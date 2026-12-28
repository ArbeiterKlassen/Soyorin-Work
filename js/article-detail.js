$(function () {
    if (typeof border_change === 'function') {
        border_change($(".at-sort-comment-a"), 10);
    }

    enhanceCodeBlocks();
    initHeadpageBlur();

    // 单击文章内图片放大灯箱
    $(".article-content img").css("cursor", "zoom-in").on("click", function () {
        if ($("#outerdiv").length && $("#innerdiv").length && $("#bigimg").length) {
            imgShow("#outerdiv", "#innerdiv", "#bigimg", $(this));
        }
    });

    $(document).on("keydown", function (e) {
        if (e.key === "Escape" && $("#outerdiv").is(":visible")) {
            $("#outerdiv").fadeOut(200);
        }
    });

    var $toc = $(".toc");
    var $tocLinks = $(".toc a");
    var $commentBox = $("#comment-box, .comment-container").first();
    var top_list = [];
    var activeIdx = -1;
    var tocFrame = 0;
    var layoutChanged = true;

    function computeHeadingOffsets() {
        top_list = [];
        $tocLinks.each(function (i, item) {
            var title_id = $(item).attr("href");
            if (title_id && title_id.charAt(0) === "#" && title_id.length > 1) {
                var $target = $(title_id);
                top_list[i] = $target.length ? $target.offset().top : Infinity;
            } else {
                top_list[i] = Infinity;
            }
        });
    }

    // Only move the outline itself. scrollIntoView would also move the article.
    function revealHeading(link) {
        var panel = $toc[0];
        var box = panel.getBoundingClientRect();
        var item = link.getBoundingClientRect();
        var header = panel.querySelector(".toc-header");
        var top = header ? header.getBoundingClientRect().bottom : box.top;
        var bottom = Math.min(box.bottom, window.innerHeight);
        var room = bottom - top - item.height;
        if (room < 0 || (item.top >= top + 6 && item.bottom <= bottom - 6)) return;
        // Leave a few neighbouring headings in view when we reach either edge.
        panel.scrollTop += item.top - top - room * 0.4;
    }

    function updateOutline() {
        tocFrame = 0;
        if (!$tocLinks.length || window.innerWidth <= 1380) return;
        var refresh = layoutChanged;
        if (refresh) computeHeadingOffsets();
        layoutChanged = false;
        var scrollTop = window.scrollY;
        if ($commentBox.length && scrollTop + 80 >= $commentBox.offset().top) {
            $toc.css("visibility", "hidden");
            return;
        }
        $toc.css("visibility", "visible");
        var next = -1;
        for (var i = 0; i < top_list.length; i++) {
            if (scrollTop + 90 >= top_list[i]) next = i;
        }
        // Let readers scroll the outline independently until the section changes.
        if (!refresh && next === activeIdx) return;
        if (activeIdx >= 0) $tocLinks.eq(activeIdx).removeAttr("id aria-current");
        activeIdx = next;
        if (activeIdx >= 0) {
            var link = $tocLinks.eq(activeIdx).attr({id: "toc-a-on", "aria-current": "location"});
            revealHeading(link[0]);
        } else {
            $toc[0].scrollTop = 0;
        }
    }

    function scheduleOutline() {
        if (!tocFrame) tocFrame = requestAnimationFrame(updateOutline);
    }

    function refreshOutline() {
        layoutChanged = true;
        scheduleOutline();
    }

    if (!$tocLinks.length) return;
    $(window).on("load resize pageshow", refreshOutline).on("scroll", scheduleOutline);
    var content = document.querySelector(".article-content");
    if (content && window.ResizeObserver) new ResizeObserver(refreshOutline).observe(content);
    refreshOutline();
    if (typeof MathJax !== "undefined" && MathJax.Hub && MathJax.Hub.Queue) {
        MathJax.Hub.Queue(refreshOutline);
    }

    $tocLinks.on("click", function (e) {
        e.preventDefault();
        computeHeadingOffsets();
        var idx = $tocLinks.index($(this));
        var targetTop = top_list[idx];
        if (typeof targetTop === "number" && isFinite(targetTop)) {
            $("body, html").stop(true).animate({
                scrollTop: Math.max(0, targetTop - 70)
            }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350);
        }
    });

});

// 点击图片显示弹窗（放大图片）
function imgShow(outerdiv, innerdiv, bigimg, _this) {
    var src = _this.attr("src");
    if (!src) return;
    var $outer = $(outerdiv);
    var $inner = $(innerdiv);
    var $big = $(bigimg);

    $big.attr("src", src);
    $("<img/>").attr("src", src).on("load", function () {
        var windowW = $(window).width();
        var windowH = $(window).height();
        var realWidth = this.width || _this.width() || 400;
        var realHeight = this.height || _this.height() || 300;
        var scale = 0.92;
        var maxW = windowW * scale;
        var maxH = windowH * scale;
        var ratio = Math.min(maxW / realWidth, maxH / realHeight, IsPC() ? 1.2 : 1);
        var imgWidth = Math.round(realWidth * ratio);
        var imgHeight = Math.round(realHeight * ratio);

        $big.css({
            width: imgWidth + "px",
            height: "auto"
        });
        $inner.css({
            position: "fixed",
            top: Math.max(10, Math.round((windowH - imgHeight) / 2)) + "px",
            left: Math.max(10, Math.round((windowW - imgWidth) / 2)) + "px",
            transform: "none"
        });
        $outer.stop(true, true).fadeIn(250);
    });

    $outer.off("click.lightbox").on("click.lightbox", function () {
        $outer.fadeOut(200);
    });
}

function detectCodeLang(el, text) {
    var attrLang = el.getAttribute("data-lang");
    if (attrLang) return attrLang.toUpperCase();
    var codeEl = el.querySelector("code");
    if (codeEl && codeEl.className) {
        var m = codeEl.className.match(/language-([a-z0-9_+-]+)/i);
        if (m) return m[1].toUpperCase();
    }
    if (/\b(ORG|EQU|MOV|AJMP|LJMP|SJMP|SETB|CLR|RETI|DB|DW)\b/.test(text)) return "ASM";
    if (/#include\b|\bsbit\b|\bvoid\s+\w+\s*\(|\bTMOD\b|\bSCON\b/.test(text)) return "C";
    if (/\bdef\s+\w+\s*\(|\bimport\s+\w+|\bnumpy\b|\bscipy\.signal\b/.test(text)) return "PYTHON";
    if (/^\s*(sudo|apt|npm|node|git|pip|cd|ls)\b/m.test(text)) return "SHELL";
    return "CODE";
}

function extractCodeText(holder) {
    var lines = holder.querySelectorAll(".code-line");
    if (lines.length) {
        return Array.prototype.map.call(lines, function (line) {
            return line.textContent === "\u00a0" ? "" : line.textContent;
        }).join("\n");
    }
    var code = holder.querySelector("code");
    return code ? code.textContent : holder.textContent;
}

function copyTextFallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
}

function enhanceCodeBlocks() {
    var holders = document.querySelectorAll(".article-content .code-holder");
    holders.forEach(function (holder) {
        if (holder.querySelector(".code-toolbar")) return;
        var rawText = extractCodeText(holder);
        var lang = detectCodeLang(holder, rawText);

        var toolbar = document.createElement("div");
        toolbar.className = "code-toolbar";

        var langSpan = document.createElement("span");
        langSpan.className = "code-lang";
        langSpan.textContent = lang;

        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "code-copy-btn";
        copyBtn.textContent = "复制代码";

        copyBtn.addEventListener("click", function () {
            var done = function () {
                copyBtn.textContent = "✓ 已复制";
                copyBtn.classList.add("copied");
                setTimeout(function () {
                    copyBtn.textContent = "复制代码";
                    copyBtn.classList.remove("copied");
                }, 1800);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(rawText).then(done, function () {
                    copyTextFallback(rawText);
                    done();
                });
            } else {
                copyTextFallback(rawText);
                done();
            }
        });

        toolbar.appendChild(langSpan);
        toolbar.appendChild(copyBtn);
        holder.insertBefore(toolbar, holder.firstChild);
    });
}

function initHeadpageBlur() {
    var headpage = document.querySelector(".headpage");
    if (!headpage) return;
    var ticking = false;
    function updateBlur() {
        ticking = false;
        var h = headpage.offsetHeight;
        if (!h) return;
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        var progress = Math.min(1, Math.max(0, y / (h * 0.85)));
        headpage.style.setProperty("--head-blur", (progress * 16).toFixed(2) + "px");
        headpage.style.setProperty("--head-tint", (progress * 0.42).toFixed(3));
    }
    window.addEventListener("scroll", function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateBlur);
        }
    }, { passive: true });
    window.addEventListener("resize", updateBlur, { passive: true });
    updateBlur();
}

function IsPC() {
    var userAgentInfo = navigator.userAgent;
    var Agents = [
        "Android", "iPhone",
        "SymbianOS", "Windows Phone",
        "iPad", "iPod"
    ];
    for (var v = 0; v < Agents.length; v++) {
        if (userAgentInfo.indexOf(Agents[v]) > 0) {
            return false;
        }
    }
    return true;
}
