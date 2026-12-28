// Keep in-page effects local. Normal links, history and anchors stay browser-managed.
window.siteMotion = (function () {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fades = new Map();
    function syncMotion() {
        if (window.jQuery?.fx) jQuery.fx.off = reduced.matches;
        if (reduced.matches) for (const fade of fades.values()) fade.cancel();
    }
    reduced.addEventListener?.('change', syncMotion);
    syncMotion();

    function reveal(node) {
        if (!node?.animate || reduced.matches) return;
        fades.get(node)?.cancel();
        const fade = node.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
        fades.set(node, fade);
        fade.oncancel = fade.onfinish = () => {
            if (fades.get(node) === fade) fades.delete(node);
        };
    }

    function toggleTheme() {
        const toggle = () => window.pagereload(document.documentElement.dataset.theme === 'dark' ? 1 : 2);
        if (reduced.matches || !document.startViewTransition) return toggle();
        document.startViewTransition(toggle);
    }

    return { reveal, toggleTheme, scrollBehavior: () => reduced.matches ? 'instant' : 'smooth' };
})();

$(function () {
    border_change($(".at-sort-comment-a"), 10);

    // 隐藏/显示移动端侧边栏
    $("#mobile_cate").on("click", function (event) {
        $("#nav-m-list").stop(true).animate({ right: "0" }, 320);
        $(document).one("click.mobileNav", function () {
            $("#nav-m-list").stop(true).animate({ right: "-280px" }, 320);
        });
        event.stopPropagation();
    });

    $("#nav-m-list").on("click", function (event) {
        event.stopPropagation();
    });

    $("#cancel").on("click", function () {
        $("#nav-m-list").stop(true).animate({ right: "-280px" }, 320);
    });

    $(".nb-a").hover(
        function () {
            $(this).next(".nav-ul").stop(true, false).show();
            $(this).addClass("nb-a-hover");
        },
        function () {
            $(this).next(".nav-ul").stop(true, false).hide();
            $(this).removeClass("nb-a-hover");
        }
    );

    $(".nav-li").hover(
        function () {
            $(this).parent(".nav-ul").stop(true, false).show();
            $(this).parent(".nav-ul").prev(".nb-a").addClass("nb-a-hover");
            $(this).addClass("li-hover");
        },
        function () {
            $(this).parent(".nav-ul").stop(true, false).hide();
            $(this).parent(".nav-ul").prev(".nb-a").removeClass("nb-a-hover");
            $(this).removeClass("li-hover");
        }
    );
});

/* 标题栏底部边框长度变化动画（已交由纯 CSS padding-right 过渡处理，避免字体加载前锁死 width 导致换行） */
function border_change(obj, length) {
    if (!obj || !obj.length) return;
    obj.css("width", "");
}

class LazyImage {
    constructor(selector) {
        this.lazyImages = Array.prototype.slice.call(document.querySelectorAll(selector));
        this.init();
    }

    inViewShow() {
        var len = this.lazyImages.length;
        for (var i = 0; i < len; i++) {
            var lazyImage = this.lazyImages[i];
            var rect = lazyImage.getBoundingClientRect();
            if (rect.top < document.documentElement.clientHeight) {
                if (lazyImage.dataset.src) lazyImage.src = lazyImage.dataset.src;
                this.lazyImages.splice(i, 1);
                len--;
                i--;
                if (this.lazyImages.length === 0) {
                    document.removeEventListener("scroll", this._throttleFn);
                }
            }
        }
    }

    throttle(fn, delay = 600, mustRun = 1200) {
        var t_start = null;
        var timer = null;
        var context = this;
        return function () {
            var t_current = +new Date();
            var args = Array.prototype.slice.call(arguments);
            clearTimeout(timer);
            if (!t_start) t_start = t_current;
            if (t_current - t_start > mustRun) {
                fn.apply(context, args);
                t_start = t_current;
            } else {
                timer = setTimeout(function () {
                    fn.apply(context, args);
                }, delay);
            }
        };
    }

    init() {
        if ("IntersectionObserver" in window) {
            var lazyImageObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var lazyImage = entry.target;
                        if (lazyImage.dataset.src) lazyImage.src = lazyImage.dataset.src;
                        lazyImageObserver.unobserve(lazyImage);
                    }
                });
            });
            this.lazyImages.forEach(function (lazyImage) {
                lazyImageObserver.observe(lazyImage);
            });
        } else {
            this.inViewShow();
            this._throttleFn = this.throttle(this.inViewShow);
            document.addEventListener("scroll", this._throttleFn);
        }
    }
}
