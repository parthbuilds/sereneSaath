(function ($) {
    "use strict";

    /*===========================================
        =    On Load Function      =
    =============================================*/
    $(window).on("load", function () {
        preloader();
        wowAnimation();
    });


    /*===========================================
        =    Preloader      =
    =============================================*/
    function preloader() {
        $('.preloader').delay(0).fadeOut();
    };


    /*===========================================
	=         Mobile Menu Active         =
    =============================================*/
    $.fn.mobilemenu = function (options) {
        var opt = $.extend(
            {
                menuToggleBtn: ".menu-toggle",
                bodyToggleClass: "body-visible",
                subMenuClass: "submenu-class",
                subMenuParent: "submenu-item-has-children",
                subMenuParentToggle: "active-class",
                meanExpandClass: "mean-expand-class",
                appendElement: '<span class="mean-expand-class"></span>',
                subMenuToggleClass: "menu-open",
                toggleSpeed: 400,
            },
            options
        );

        return this.each(function () {
            var menu = $(this);

            function menuToggle() {
                menu.toggleClass(opt.bodyToggleClass);

                var subMenu = "." + opt.subMenuClass;
                $(subMenu).each(function () {
                    if ($(this).hasClass(opt.subMenuToggleClass)) {
                        $(this).removeClass(opt.subMenuToggleClass);
                        $(this).css("display", "none");
                        $(this).parent().removeClass(opt.subMenuParentToggle);
                    }
                });
            }

            menu.find("li").each(function () {
                var submenu = $(this).find("ul");
                submenu.addClass(opt.subMenuClass);
                submenu.css("display", "none");
                submenu.parent().addClass(opt.subMenuParent);
                submenu.prev("a").append(opt.appendElement);
                submenu.next("a").append(opt.appendElement);
            });

            function toggleDropDown($element) {
                var $parent = $($element).parent();
                var $siblings = $parent.siblings();

                $siblings.removeClass(opt.subMenuParentToggle);
                $siblings.find("ul").slideUp(opt.toggleSpeed).removeClass(opt.subMenuToggleClass);

                $parent.toggleClass(opt.subMenuParentToggle);
                $($element).next("ul").slideToggle(opt.toggleSpeed).toggleClass(opt.subMenuToggleClass);
            }

            var expandToggler = "." + opt.meanExpandClass;
            $(expandToggler).each(function () {
                $(this).on("click", function (e) {
                    e.preventDefault();
                    toggleDropDown($(this).parent());
                });
            });

            $(opt.menuToggleBtn).each(function () {
                $(this).on("click", function () {
                    menuToggle();
                });
            });

            menu.on("click", function (e) {
                e.stopPropagation();
                menuToggle();
            });

            menu.find("div").on("click", function (e) {
                e.stopPropagation();
            });
        });
    };
    $(".mobile-menu-wrapper").mobilemenu();


    /*===========================================
	=         Desk Menu Active         =
    =============================================*/
    $.fn.deskmenu = function (options) {
        var opt = $.extend(
            {
                menuToggleBtn: ".menu-toggle2",
                bodyToggleClass: "body-visible",
                subMenuClass: "submenu-class2",
                subMenuParent: "submenu-item-has-children2",
                subMenuParentToggle: "active-class2",
                meanExpandClass: "mean-expand-class2",
                appendElement: '<span class="mean-expand-class2"></span>',
                subMenuToggleClass: "menu-open2",
                toggleSpeed: 400,
            },
            options
        );

        return this.each(function () {
            var menu = $(this);

            function menuToggle() {
                menu.toggleClass(opt.bodyToggleClass);

                var subMenu = "." + opt.subMenuClass;
                $(subMenu).each(function () {
                    if ($(this).hasClass(opt.subMenuToggleClass)) {
                        $(this).removeClass(opt.subMenuToggleClass);
                        $(this).css("display", "none");
                        $(this).parent().removeClass(opt.subMenuParentToggle);
                    }
                });
            }

            menu.find("li").each(function () {
                var submenu = $(this).find("ul");
                submenu.addClass(opt.subMenuClass);
                submenu.css("display", "none");
                submenu.parent().addClass(opt.subMenuParent);
                submenu.prev("a").append(opt.appendElement);
                submenu.next("a").append(opt.appendElement);
            });

            function toggleDropDown($element) {
                var $parent = $($element).parent();
                var $siblings = $parent.siblings();

                $siblings.removeClass(opt.subMenuParentToggle);
                $siblings.find("ul").slideUp(opt.toggleSpeed).removeClass(opt.subMenuToggleClass);

                $parent.toggleClass(opt.subMenuParentToggle);
                $($element).next("ul").slideToggle(opt.toggleSpeed).toggleClass(opt.subMenuToggleClass);
            }

            var expandToggler = "." + opt.meanExpandClass;
            $(expandToggler).each(function () {
                $(this).on("click", function (e) {
                    e.preventDefault();
                    toggleDropDown($(this).parent());
                });
            });

            $(opt.menuToggleBtn).each(function () {
                $(this).on("click", function () {
                    menuToggle();
                });
            });

            menu.on("click", function (e) {
                e.stopPropagation();
                menuToggle();
            });

            menu.find("div").on("click", function (e) {
                e.stopPropagation();
            });
        });
    };

    $(".desk-menu-wrapper").deskmenu();



    /*===========================================
	=         Sticky Fix         =
    =============================================*/
    $(window).scroll(function () {
        var topPos = $(this).scrollTop();
        if (topPos > 500) {
            $('.sticky-wrapper').addClass('header-sticky');
        } else {
            $('.sticky-wrapper').removeClass('header-sticky')
        }
    })


    /*===========================================
	=         Scroll To Top         =
    =============================================*/
    if($('.scroll-top')) {
        var scrollTopbtn = document.querySelector('.scroll-top');
        var progressPath = document.querySelector('.scroll-top path');
        var pathLength = progressPath.getTotalLength();
        progressPath.style.transition = progressPath.style.WebkitTransition = 'none';
        progressPath.style.strokeDasharray = pathLength + ' ' + pathLength;
        progressPath.style.strokeDashoffset = pathLength;
        progressPath.getBoundingClientRect();
        progressPath.style.transition = progressPath.style.WebkitTransition = 'stroke-dashoffset 10ms linear';
        var updateProgress = function () {
            var scroll = $(window).scrollTop();
            var height = $(document).height() - $(window).height();
            var progress = pathLength - (scroll * pathLength / height);
            progressPath.style.strokeDashoffset = progress;
        }
        updateProgress();
        $(window).scroll(updateProgress);
        var offset = 50;
        var duration = 750;
        jQuery(window).on('scroll', function() {
            if (jQuery(this).scrollTop() > offset) {
                jQuery(scrollTopbtn).addClass('show');
            } else {
                jQuery(scrollTopbtn).removeClass('show');
            }
        });
        jQuery(scrollTopbtn).on('click', function(event) {
            event.preventDefault();
            jQuery('html, body').animate({scrollTop: 0}, 1);
            return false;
        })
    }


    /*===========================================
	=         Set Background Image         =
    =============================================*/
    function setResponsiveBackgrounds() {
        $("[data-bg-src], [data-bg-src-desktop]").each(function () {
            var $el = $(this);
            var desktopSrc = $el.attr("data-bg-src-desktop") || $el.attr("data-bg-src");
            var mobileSrc = $el.attr("data-bg-src-mobile");
            var src = mobileSrc && window.matchMedia("(max-width: 575px)").matches ? mobileSrc : desktopSrc;

            if (!desktopSrc || $el.attr("data-current-bg-src") === src) {
                return;
            }

            $el.css("background-image", "url(" + src + ")");
            $el.attr("data-bg-src-desktop", desktopSrc);
            $el.attr("data-current-bg-src", src);
            $el.removeAttr("data-bg-src").addClass("background-image");
        });
    }

    setResponsiveBackgrounds();
    $(window).on("resize orientationchange", setResponsiveBackgrounds);

    /*===========================================
	=         Set Background Mask         =
    =============================================*/
    if ($('[data-mask-src]').length > 0) {
        $('[data-mask-src]').each(function () {
          var mask = $(this).attr('data-mask-src');
          $(this).css({
            'mask-image': 'url(' + mask + ')',
            '-webkit-mask-image': 'url(' + mask + ')'
          });
          $(this).addClass('bg-mask');
          $(this).removeAttr('data-mask-src');
        });
    };

    /*===========================================
	=         Slick Global Slider         =
    =============================================*/
    $(".global-carousel").each(function () {
        var carouselSlide = $(this);

        // Collect Data
        function d(data) {
            return carouselSlide.data(data);
        }

        // Custom Arrow Button
        var prevButton =
                '<button type="button" class="slick-prev"><i class="' +
                d("prev-arrow") +
                '"></i></button>',
            nextButton =
                '<button type="button" class="slick-next"><i class="' +
                d("next-arrow") +
                '"></i></button>';

        // Function For Custom Arrow Btn
        $("[data-slick-next]").each(function () {
            $(this).on("click", function (e) {
                e.preventDefault();
                $($(this).data("slick-next")).slick("slickNext");
            });
        });

        $("[data-slick-prev]").each(function () {
            $(this).on("click", function (e) {
                e.preventDefault();
                $($(this).data("slick-prev")).slick("slickPrev");
            });
        });

        // Check for arrow wrapper
        if (d("arrows") == true) {
            if (!carouselSlide.closest(".arrow-wrap").length) {
                carouselSlide.closest(".container").parent().addClass("arrow-wrap");
            }
        }

        carouselSlide.slick({
            dots: d("dots") ? true : false,
            fade: d("fade") ? true : false,
            arrows: d("arrows") ? true : false,
            speed: d("speed") ? d("speed") : 1000,
            asNavFor: d("asnavfor") ? d("asnavfor") : false,
            autoplay: d("autoplay") == false ? false : true,
            infinite: d("infinite") == false ? false : true,
            slidesToShow: d("slide-show") ? d("slide-show") : 1,
            adaptiveHeight: d("adaptive-height") ? true : false,
            centerMode: d("center-mode") ? true : false,
            autoplaySpeed: d("autoplay-speed") ? d("autoplay-speed") : 8000,
            centerPadding: d("center-padding") ? d("center-padding") : "0",
            focusOnSelect: d("focuson-select") == false ? false : true,
            pauseOnFocus: d("pauseon-focus") ? true : false,
            pauseOnHover: d("pauseon-hover") ? true : false,
            variableWidth: d("variable-width") ? true : false,
            vertical: d("vertical") ? true : false,
            verticalSwiping: d("vertical") ? true : false,
            prevArrow: d("prev-arrow")
                ? prevButton
                : '<button type="button" class="slick-prev"><i class="fas fa-arrow-left"></i></button>',
            nextArrow: d("next-arrow")
                ? nextButton
                : '<button type="button" class="slick-next"><i class="fas fa-arrow-right"></i></button>',
            rtl: $("html").attr("dir") == "rtl" ? true : false,
            responsive: [
                {
                    breakpoint: 1600,
                    settings: {
                        arrows: d("xl-arrows") ? true : false,
                        dots: d("xl-dots") ? true : false,
                        slidesToShow: d("xl-slide-show")
                            ? d("xl-slide-show")
                            : d("slide-show"),
                        centerMode: d("xl-center-mode") ? true : false,
                        centerPadding: d("xl-center-padding") ? d("xl-center-padding") : "0",
                    },
                },
                {
                    breakpoint: 1400,
                    settings: {
                        arrows: d("ml-arrows") ? true : false,
                        dots: d("ml-dots") ? true : false,
                        slidesToShow: d("ml-slide-show")
                            ? d("ml-slide-show")
                            : d("slide-show"),
                        centerMode: d("ml-center-mode") ? true : false,
                        centerPadding: d("ml-center-padding") ? d("ml-center-padding") : "0",
                    },
                },
                {
                    breakpoint: 1200,
                    settings: {
                        arrows: d("lg-arrows") ? true : false,
                        dots: d("lg-dots") ? true : false,
                        slidesToShow: d("lg-slide-show")
                            ? d("lg-slide-show")
                            : d("slide-show"),
                        centerMode: d("lg-center-mode")
                            ? d("lg-center-mode")
                            : false,
                        centerPadding: d("lg-center-padding") ? d("lg-center-padding") : "0",
                    },
                },
                {
                    breakpoint: 992,
                    settings: {
                        arrows: d("md-arrows") ? true : false,
                        dots: d("md-dots") ? true : false,
                        slidesToShow: d("md-slide-show")
                            ? d("md-slide-show")
                            : 1,
                        centerMode: d("md-center-mode")
                            ? d("md-center-mode")
                            : false,
                        centerPadding: 0,
                    },
                },
                {
                    breakpoint: 768,
                    settings: {
                        arrows: d("sm-arrows") ? true : false,
                        dots: d("sm-dots") ? true : false,
                        slidesToShow: d("sm-slide-show")
                            ? d("sm-slide-show")
                            : 1,
                        centerMode: d("sm-center-mode")
                            ? d("sm-center-mode")
                            : false,
                        centerPadding: 0,
                    },
                },
                {
                    breakpoint: 576,
                    settings: {
                        arrows: d("xs-arrows") ? true : false,
                        dots: d("xs-dots") ? true : false,
                        slidesToShow: d("xs-slide-show")
                            ? d("xs-slide-show")
                            : 1,
                        centerMode: d("xs-center-mode")
                            ? d("xs-center-mode")
                            : false,
                        centerPadding: 0,
                    },
                },
                // You can unslick at a given breakpoint now by adding:
                // settings: "unslick"
                // instead of a settings object
            ],
        });
    });


    /*===========================================
	=         Custom Animation For Slider     =
    =============================================*/
    $('[data-ani-duration]').each(function () {
        var durationTime = $(this).data('ani-duration');
        $(this).css('animation-duration', durationTime);
    });

    $('[data-ani-delay]').each(function () {
        var delayTime = $(this).data('ani-delay');
        $(this).css('animation-delay', delayTime);
    });

    $('[data-ani]').each(function () {
        var animaionName = $(this).data('ani');
        $(this).addClass(animaionName);
        $('.slick-current [data-ani]').addClass('slider-animated');
    });

    $('.global-carousel').on('afterChange', function (event, slick, currentSlide, nextSlide) {
        $(slick.$slides).find('[data-ani]').removeClass('slider-animated');
        $(slick.$slides[currentSlide]).find('[data-ani]').addClass('slider-animated');
    })


    /*===========================================
	=         Ajax Contact Form         =
    =============================================*/
    var bookingTimeOptions = [
        "08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM",
        "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
        "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM",
        "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
        "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM",
        "06:00 PM", "06:30 PM", "07:00 PM", "07:30 PM",
        "08:00 PM", "08:30 PM", "09:00 PM"
    ];

    function padNumber(value) {
        return value < 10 ? "0" + value : String(value);
    }

    function formatDateValue(date) {
        return [
            date.getFullYear(),
            padNumber(date.getMonth() + 1),
            padNumber(date.getDate())
        ].join("-");
    }

    function formatBookingDate(value) {
        if (!value) {
            return "Select a date";
        }

        var date = new Date(value + "T00:00:00");
        return date.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function startOfDay(date) {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }

    function renderBookingCalendar($picker) {
        var viewDate = $picker.data("viewDate");
        var minDate = $picker.data("minDate");
        var maxDate = $picker.data("maxDate");
        var selectedValue = $picker.find(".booking-date-input").val();
        var $month = $picker.find(".booking-date-picker__month");
        var $grid = $picker.find(".booking-date-picker__grid");

        $month.text(viewDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" }));
        $grid.empty();

        var firstOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
        var lastOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
        var startWeekday = firstOfMonth.getDay();

        for (var blank = 0; blank < startWeekday; blank++) {
            $grid.append('<span class="booking-date-picker__day is-empty"></span>');
        }

        for (var day = 1; day <= lastOfMonth.getDate(); day++) {
            var currentDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
            var currentValue = formatDateValue(currentDate);
            var isDisabled = currentDate < minDate || currentDate > maxDate;
            var isSelected = selectedValue === currentValue;

            $grid.append(
                '<button type="button" class="booking-date-picker__day' +
                (isDisabled ? ' is-disabled' : '') +
                (isSelected ? ' is-selected' : '') +
                '" data-date="' + currentValue + '"' +
                (isDisabled ? ' disabled' : '') + '>' + day + '</button>'
            );
        }

        $picker.find(".booking-date-picker__nav--prev").prop(
            "disabled",
            viewDate.getFullYear() === minDate.getFullYear() && viewDate.getMonth() === minDate.getMonth()
        );
        $picker.find(".booking-date-picker__nav--next").prop(
            "disabled",
            viewDate.getFullYear() === maxDate.getFullYear() && viewDate.getMonth() === maxDate.getMonth()
        );
    }

    $(".booking-date-picker").each(function () {
        var $picker = $(this);
        var today = startOfDay(new Date());
        var maxDate = startOfDay(new Date());
        maxDate.setDate(today.getDate() + 30);

        $picker.data("minDate", today);
        $picker.data("maxDate", maxDate);
        $picker.data("viewDate", new Date(today.getFullYear(), today.getMonth(), 1));
        renderBookingCalendar($picker);
    });

    $(".booking-time-slot").each(function () {
        var $select = $(this);
        bookingTimeOptions.forEach(function (label) {
            var value = label.toLowerCase().replace(/\s/g, "");
            $select.append('<option value="' + value + '">' + label + '</option>');
        });
    });

    function syncBookingCustomSelect($select) {
        var $custom = $select.next(".booking-custom-select");
        var selectedText = $select.find("option:selected").text();
        var hasValue = Boolean($select.val());

        $custom.find(".booking-custom-select__value")
            .text(selectedText)
            .toggleClass("is-placeholder", !hasValue);
        $custom.find(".booking-custom-select__option")
            .removeClass("is-selected")
            .filter('[data-value="' + $select.val() + '"]')
            .addClass("is-selected");
    }

    $(".booking-contact-form select").each(function () {
        var $select = $(this);
        var optionsHtml = "";

        $select.find("option").each(function () {
            var $option = $(this);
            if ($option.is(":disabled")) {
                return;
            }
            optionsHtml += '<button type="button" class="booking-custom-select__option" data-value="' +
                $option.attr("value") + '">' + $option.text() + '</button>';
        });

        $select.after(
            '<div class="booking-custom-select">' +
                '<button type="button" class="booking-custom-select__button" aria-haspopup="listbox" aria-expanded="false">' +
                    '<span class="booking-custom-select__value"></span>' +
                    '<i class="fas fa-chevron-down"></i>' +
                '</button>' +
                '<div class="booking-custom-select__menu" role="listbox">' + optionsHtml + '</div>' +
            '</div>'
        );
        syncBookingCustomSelect($select);
    });

    $(document).on("click", ".booking-custom-select__button", function () {
        var $custom = $(this).closest(".booking-custom-select");
        $(".booking-custom-select").not($custom).removeClass("is-open").find(".booking-custom-select__button").attr("aria-expanded", "false");
        $custom.toggleClass("is-open");
        $(this).attr("aria-expanded", $custom.hasClass("is-open") ? "true" : "false");
    });

    $(document).on("click", ".booking-custom-select__option", function () {
        var $option = $(this);
        var $custom = $option.closest(".booking-custom-select");
        var $select = $custom.prev("select");

        $select.val($option.data("value")).trigger("change").removeClass("is-invalid");
        syncBookingCustomSelect($select);
        $custom.removeClass("is-open").find(".booking-custom-select__button").attr("aria-expanded", "false");
    });

    $(document).on("click", function (event) {
        if (!$(event.target).closest(".booking-custom-select").length) {
            $(".booking-custom-select").removeClass("is-open").find(".booking-custom-select__button").attr("aria-expanded", "false");
        }
    });

    $(".booking-contact-form select").on("change", function () {
        syncBookingCustomSelect($(this));
    });

    function syncBookingTypeFields($form) {
        var isSession = $form.find('input[name="booking_type"]:checked').val() === "session";
        var $sessionOnly = $form.find(".booking-session-only");
        var $freeSlot = $form.find(".booking-free-slot");

        $sessionOnly.find("select, input, textarea").prop("disabled", !isSession);
        $sessionOnly.find("select").prop("required", isSession);
        $freeSlot.find("select, input, textarea, button").prop("disabled", true);
        $freeSlot.find('input[name="preferred_date"], select[name="time_slot_1"]').prop("required", false);
        $freeSlot.addClass("is-hidden").hide();

        if (isSession) {
            $sessionOnly.removeClass("is-hidden").stop(true, true).slideDown(220);
        } else {
            $sessionOnly.find("select").prop("required", false).val("").trigger("change");
            $sessionOnly.stop(true, true).slideUp(220, function () {
                $(this).addClass("is-hidden");
            });
        }
    }

    function setBookingSubmitText($form, text) {
        $form.find('.form-btn button[type="submit"] .effect-1').text(text);
    }

    function calendlyUrlWithPrefill(baseUrl, name, email) {
        var fallbackUrl = "https://calendly.com/serenesaath/serene-saath";
        var cleanBaseUrl = /^https:\/\/calendly\.com\/[^/?#]+(\/[^/?#]+)?/.test(baseUrl || "") ? baseUrl : fallbackUrl;
        var url = new URL(cleanBaseUrl);

        url.searchParams.set("hide_event_type_details", "1");
        url.searchParams.set("hide_gdpr_banner", "1");
        if (name) {
            url.searchParams.set("name", name);
        }
        if (email) {
            url.searchParams.set("email", email);
        }

        return url.toString();
    }

    function showCalendlyStep($form, payload) {
        var $step = $form.find(".booking-calendly-step");
        var $widget = $step.find(".calendly-inline-widget");
        var $loader = $step.find(".booking-calendly-loader");
        var baseUrl = payload.calendly_url || $widget.attr("data-url") || "https://calendly.com/serenesaath/serene-saath";
        var url = calendlyUrlWithPrefill(baseUrl, payload.name, payload.email);

        $widget.attr("data-url", url).empty();
        $loader.show();
        $step.find(".booking-complete-step").addClass("is-hidden");
        $step.find(".booking-calendly-link").attr("href", url);
        $step.removeClass("is-hidden");
        $form.find(".row, .form-btn").hide();
        try {
            localStorage.setItem("serenePaidCalendly", JSON.stringify({
                calendly_url: payload.calendly_url || "https://calendly.com/serenesaath/serene-saath",
                name: payload.name || "",
                email: payload.email || ""
            }));
        } catch (_error) {}

        setTimeout(function () {
            $loader.fadeOut(180);
        }, 1200);

        setTimeout(function () {
            var offset = $step.offset();
            if (offset) {
                $("html, body").animate({ scrollTop: Math.max(offset.top - 120, 0) }, 450);
            }
        }, 120);

        if (window.Calendly && window.Calendly.initInlineWidget) {
            window.Calendly.initInlineWidget({ url: url, parentElement: $widget[0] });
            return;
        }

        if (!document.querySelector('script[src="https://assets.calendly.com/assets/external/widget.js"]')) {
            var script = document.createElement("script");
            script.src = "https://assets.calendly.com/assets/external/widget.js";
            script.async = true;
            script.onload = function () {
                if (window.Calendly && window.Calendly.initInlineWidget) {
                    window.Calendly.initInlineWidget({ url: url, parentElement: $widget[0] });
                }
            };
            document.body.appendChild(script);
        }
    }

    function resetBookingOtpStep($form) {
        $form.find('input[name="booking_action"]').val("submit_booking");
        $form.find(".booking-otp-step").addClass("is-hidden");
        $form.find(".booking-calendly-step").addClass("is-hidden");
        $form.find(".booking-complete-step").addClass("is-hidden");
        $form.find(".booking-resend-status").text("");
        $form.find(".booking-resend-otp").prop("disabled", false).text("Resend OTP");
        $form.find(".row, .form-btn").show();
        $form.find('input[name="booking_token"]').val("");
        $form.find('input[name="booking_otp"]').prop("required", false).val("").removeClass("is-invalid");
        var isSession = $form.find('input[name="booking_type"]:checked').val() === "session";
        setBookingSubmitText($form, isSession ? "REQUEST SESSION" : "BOOK FREE SESSION");
    }

    function markCalendlyComplete() {
        var $form = $(".booking-contact-form").first();
        var $step = $form.find(".booking-calendly-step");

        $step.find(".booking-calendly-frame, .booking-calendly-link").hide();
        $step.find(".booking-complete-step").removeClass("is-hidden");
        $form.find(".form-messages").removeClass("error").addClass("success").text("Your slot has been selected. Please check your email for the Calendly confirmation.");
        try {
            localStorage.removeItem("serenePaidCalendly");
        } catch (_error) {}
    }

    window.addEventListener("message", function (event) {
        if (event.origin !== "https://calendly.com") {
            return;
        }
        if (event.data && event.data.event === "calendly.event_scheduled") {
            markCalendlyComplete();
        }
    });

    function startOtpResendCooldown($form, seconds) {
        var remaining = Number(seconds || 60);
        var $button = $form.find(".booking-resend-otp");
        var $status = $form.find(".booking-resend-status");

        clearInterval($form.data("otpTimer"));
        $button.prop("disabled", true);
        $status.text("You can resend in " + remaining + "s.");

        var timer = setInterval(function () {
            remaining -= 1;
            if (remaining <= 0) {
                clearInterval(timer);
                $button.prop("disabled", false).text("Resend OTP");
                $status.text("");
                return;
            }
            $status.text("You can resend in " + remaining + "s.");
        }, 1000);

        $form.data("otpTimer", timer);
    }

    $(".booking-contact-form").each(function () {
        syncBookingTypeFields($(this));
        resetBookingOtpStep($(this));
    });

    $(document).on("change", '.booking-contact-form input[name="booking_type"]', function () {
        var $form = $(this).closest(".booking-contact-form");
        syncBookingTypeFields($form);
        resetBookingOtpStep($form);
    });

    $(document).on("input change", ".booking-contact-form input, .booking-contact-form textarea, .booking-contact-form select", function () {
        var $field = $(this);
        if ($field.attr("name") === "booking_otp" || $field.attr("name") === "booking_action") {
            return;
        }
        resetBookingOtpStep($field.closest(".booking-contact-form"));
    });

    $(document).on("click", ".booking-resend-otp", function () {
        var $form = $(this).closest(".booking-contact-form");
        var $formMessages = $form.find(".form-messages");
        var token = $form.find('input[name="booking_token"]').val();

        if (!token) {
            $formMessages.removeClass("success").addClass("error").text("Please submit the paid session request first.");
            return;
        }

        $(this).prop("disabled", true).text("Sending...");
        var resendData = $form.serializeArray().filter(function (field) {
            return field.name !== "booking_action";
        });
        resendData.push({ name: "booking_action", value: "resend_otp" });

        $.ajax({
            url: $form.attr("action"),
            data: $.param(resendData),
            type: "POST",
        })
        .done(function (response) {
            var payload = typeof response === "string" ? JSON.parse(response) : response;
            $form.find('input[name="booking_token"]').val(payload.booking_token);
            $formMessages.removeClass("error").addClass("success").text(payload.message);
            startOtpResendCooldown($form, payload.resend_after_seconds || 60);
        })
        .fail(function (data) {
            var errorResponse = data.responseText;
            try {
                var parsedError = JSON.parse(errorResponse);
                if (parsedError && parsedError.message) {
                    errorResponse = parsedError.message;
                }
            } catch (_e) {}
            $formMessages.removeClass("success").addClass("error").text(errorResponse || "Could not resend OTP. Please try again.");
            $form.find(".booking-resend-otp").prop("disabled", false).text("Resend OTP");
        });
    });

    $(document).on("click", ".booking-date-picker__button", function () {
        var $picker = $(this).closest(".booking-date-picker");
        $(".booking-date-picker").not($picker).removeClass("is-open");
        $picker.toggleClass("is-open");
    });

    $(document).on("click", ".booking-date-picker__nav", function () {
        var $picker = $(this).closest(".booking-date-picker");
        var viewDate = $picker.data("viewDate");
        var direction = $(this).hasClass("booking-date-picker__nav--next") ? 1 : -1;
        var nextView = new Date(viewDate.getFullYear(), viewDate.getMonth() + direction, 1);

        $picker.data("viewDate", nextView);
        renderBookingCalendar($picker);
    });

    $(document).on("click", ".booking-date-picker__day", function () {
        var $day = $(this);
        var $picker = $day.closest(".booking-date-picker");
        var $input = $picker.closest(".form-group").find(".booking-date-input");
        var selectedValue = $day.data("date");
        var $value = $picker.find(".booking-date-picker__value");

        $picker.find(".booking-date-picker__day").removeClass("is-selected");
        $day.addClass("is-selected");
        $input.val(selectedValue);
        $value.text(formatBookingDate(selectedValue)).removeClass("is-placeholder");
        $input.removeClass("is-invalid");
        $picker.removeClass("is-open");
    });

    $(document).on("click", function (event) {
        if (!$(event.target).closest(".booking-date-picker").length) {
            $(".booking-date-picker").removeClass("is-open");
        }
    });

    $(".ajax-contact").on("submit", function (event) {
        event.preventDefault();

        var $form = $(this);
        var $formMessages = $form.find(".form-messages");
        var $submitButton = $form.find('button[type="submit"]');
        var currentAction = $form.find('input[name="booking_action"]').val();
        var isValid = true;

        var isSession = $form.find('input[name="booking_type"]:checked').val() === "session";
        var isOtpMode = $form.find('input[name="booking_action"]').val() === "verify_otp";

        var $requiredFields = isOtpMode
            ? $form.find('input[name="booking_otp"]')
            : $form.find('[required]');

        $requiredFields.each(function () {
            var $field = $(this);
            $field.prop("required", true);

            var fieldValid = this.checkValidity();
            $field.toggleClass("is-invalid", !fieldValid);
            if (!fieldValid) {
                isValid = false;
            }
        });

        if (!isValid) {
            $formMessages.removeClass("success").addClass("error").text("Please complete the required fields.");
            return;
        }

        $submitButton.prop("disabled", true);

        $.ajax({
            url: $form.attr("action"),
            data: $form.serialize(),
            type: "POST",
        })
        .done(function (response) {
            var payload = response;
            if (typeof response === "string") {
                try {
                    payload = JSON.parse(response);
                } catch (_error) {
                    payload = null;
                }
            }

            if (payload && payload.status === "otp_sent") {
                $formMessages.removeClass("error").addClass("success").text(payload.message);
                $form.find('input[name="booking_action"]').val("verify_otp");
                $form.find('input[name="booking_token"]').val(payload.booking_token);
                $form.find(".booking-otp-step").removeClass("is-hidden");
                $form.find('input[name="booking_otp"]').focus();
                setBookingSubmitText($form, "VERIFY OTP & CONFIRM");
                startOtpResendCooldown($form, payload.resend_after_seconds || 60);
                return;
            }

            if (payload && (payload.status === "submitted" || payload.status === "confirmed" || payload.status === "calendar_ready")) {
                $formMessages.removeClass("error").addClass("success").text(payload.message);
                if (payload.status === "confirmed" || payload.status === "calendar_ready") {
                    showCalendlyStep($form, payload);
                    return;
                }
                $form[0].reset();
                resetBookingOtpStep($form);
                $form.find("select").each(function () {
                    syncBookingCustomSelect($(this));
                });
                $form.find(".booking-date-picker__value").text("Select a date").addClass("is-placeholder");
                return;
            }

            $formMessages.removeClass("error").addClass("success").text(response);
        })
        .fail(function (data) {
            $formMessages.removeClass("success").addClass("error");
            var errorResponse = data.responseText;
            try {
                var parsedError = JSON.parse(errorResponse);
                if (parsedError && parsedError.message) {
                    errorResponse = parsedError.message;
                }
            } catch (_e) {
                // keep raw text
            }
            $formMessages.html(errorResponse || "Oops! An error occurred and your booking could not be sent.");
        })
        .always(function () {
            $submitButton.prop("disabled", false);
        });
    });

    $(".booking-contact-form").each(function () {
        var $form = $(this);
        try {
            var storedCalendly = localStorage.getItem("serenePaidCalendly");
            if (storedCalendly) {
                showCalendlyStep($form, JSON.parse(storedCalendly));
            }
        } catch (_error) {}
    });



    /*===========================================
	=         Search Box Popup         =
    =============================================*/
    function popupSarchBox($searchBox, $searchOpen, $searchCls, $toggleCls) {
        $($searchOpen).on("click", function (e) {
            e.preventDefault();
            $($searchBox).addClass($toggleCls);
        });
        $($searchBox).on("click", function (e) {
            e.stopPropagation();
            $($searchBox).removeClass($toggleCls);
        });
        $($searchBox)
            .find("form")
            .on("click", function (e) {
                e.stopPropagation();
                $($searchBox).addClass($toggleCls);
            });
        $($searchCls).on("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            $($searchBox).removeClass($toggleCls);
        });
    }
    popupSarchBox(
        ".popup-search-box",
        ".searchBoxToggler",
        ".searchClose",
        "show"
    );



    /*===========================================
	=         Popup Sidemenu         =
    =============================================*/
    function popupSideMenu($sideMenu, $sideMunuOpen, $sideMenuCls, $toggleCls) {
        // Sidebar Popup
        $($sideMunuOpen).on('click', function (e) {
            e.preventDefault();
            $($sideMenu).addClass($toggleCls);
        });
        $($sideMenu).on('click', function (e) {
            e.stopPropagation();
            $($sideMenu).removeClass($toggleCls)
        });

        var sideMenuChild = $sideMenu + ' > div';
        $(sideMenuChild).on('click', function (e) {
            e.stopPropagation();
            $($sideMenu).addClass($toggleCls)
        });
        $($sideMenuCls).on('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            $($sideMenu).removeClass($toggleCls);
        });
    };
    popupSideMenu('.sidemenu-wrapper', '.sideMenuToggler', '.sideMenuCls', 'show');



    /*===========================================
	=         Magnific Popup         =
    =============================================*/
    /* magnificPopup img view */
    $(".popup-image").magnificPopup({
        type: "image",
        mainClass: 'mfp-zoom-in',
        removalDelay: 260,
        gallery: {
            enabled: true,
        },
    });

    /* magnificPopup video view */
    $(".popup-video").magnificPopup({
        type: "iframe",
        mainClass: 'mfp-zoom-in',
        removalDelay: 260,
    });



    /*===========================================
	=        Masonary Active         =
    =============================================*/
    $(".masonary-active").imagesLoaded(function () {
        var $filter = ".masonary-active",
            $filterItem = ".filter-item";

        if ($($filter).length > 0) {
            var $grid = $($filter).isotope({
                itemSelector: $filterItem,
                filter: "*",
                masonry: {
                    // use outer width of grid-sizer for columnWidth
                    columnWidth: 1,
                },
            });
        }
    });


    /*===========================================
	=         Shape Mockup         =
    =============================================*/
    $.fn.shapeMockup = function () {
        var $shape = $(this);
        $shape.each(function () {
            var $currentShape = $(this),
                shapeTop = $currentShape.data("top"),
                shapeRight = $currentShape.data("right"),
                shapeBottom = $currentShape.data("bottom"),
                shapeLeft = $currentShape.data("left");
            $currentShape
                .css({
                    top: shapeTop,
                    right: shapeRight,
                    bottom: shapeBottom,
                    left: shapeLeft,
                })
                .removeAttr("data-top")
                .removeAttr("data-right")
                .removeAttr("data-bottom")
                .removeAttr("data-left")
                .parent()
                .addClass("shape-mockup-wrap");
        });
    };

    if ($(".shape-mockup")) {
        $(".shape-mockup").shapeMockup();
    }



    /*===========================================
	=         Progress Bar Animation         =
    =============================================*/
    $('.progress-bar').waypoint(function() {
        $('.progress-bar').css({
        animation: "animate-positive 1.8s",
        opacity: "1"
        });
    }, { offset: '90%' });

    

    /*===========================================
	=         Counter Up         =
    =============================================*/
    $(".counter-number").counterUp({
        delay: 10,
        time: 1000,
    });



    /*===========================================
	=         Marquee Active         =
    =============================================*/
    if ($(".marquee_mode").length) {
        $('.marquee_mode').marquee({
            speed: 50,
            gap: 0,
            delayBeforeStart: 0,
            direction: 'left',
            duplicated: true,
            pauseOnHover: true,
            startVisible:true,
        });
    }

    /*===========================================
	=         GSAP Register         =
    =============================================*/
    window.gsap.registerPlugin(
        window.TweenMax
    );
    gsap.registerPlugin(ScrollTrigger);

    /////////////////////////////////////////////////////
    // Magnate Animation
    var magnets = document.querySelectorAll('.gsap-magnetic')
    var strength = 50

    magnets.forEach( (magnet) => {
        magnet.addEventListener('mousemove', moveMagnet );
        magnet.addEventListener('mouseout', function(event) {
            TweenMax.to( event.currentTarget, 1, {x: 0, y: 0, ease: Power4.easeOut})
        } );
    });

    function moveMagnet(event) {
        var magnetButton = event.currentTarget
        var bounding = magnetButton.getBoundingClientRect()

        TweenMax.to( magnetButton, 1, {
            x: ((( event.clientX - bounding.left)/magnetButton.offsetWidth) - 0.5) * strength,
            y: ((( event.clientY - bounding.top)/magnetButton.offsetHeight) - 0.5) * strength,
            ease: Power4.easeOut
        })
    }

    document.querySelectorAll(".scroll-text-ani").forEach((line) => {
        gsap.to(line, {
        backgroundImage: "linear-gradient(to right, #0B1422 100%, #D5D7DA 100%)",
        ease: "none",
        scrollTrigger: {
            trigger: line,
            start: "top bottom",
            end: "top center",
            scrub: 1
        }
        });
    });
    /*===========================================
	=         Jarallax Active         =
    =============================================*/
    $('.jarallax').jarallax();


    /*===========================================
        =        Wow Active         =
    =============================================*/
    function wowAnimation() {
        var wow = new WOW({
            boxClass: 'wow',
            animateClass: 'animated',
            offset: 0,
            mobile: false,
            live: true
        });
        wow.init();
    }

    /*===========================================
        =        Price Slider         =
    =============================================*/
    $(".price_slider").slider({
        range: true,
        min: 0,
        max: 200,
        values: [20, 130],
        slide: function (event, ui) {
          $(".from").text("$" + ui.values[0]);
          $(".to").text("$" + ui.values[1]);
        }
      });
    $(".from").text("$" + $(".price_slider").slider("values", 0));
    $(".to").text("$" + $(".price_slider").slider("values", 1));

    /*===========================================
        =        Quantity         =
    =============================================*/
    $(".quantity-plus").each(function () {
        $(this).on("click", function (e) {
            e.preventDefault();
            var $qty = $(this).siblings(".qty-input");
            var currentVal = parseInt($qty.val(), 10);
            if (!isNaN(currentVal)) {
                $qty.val(currentVal + 1);
            }
        });
    });

    $(".quantity-minus").each(function () {
        $(this).on("click", function (e) {
            e.preventDefault();
            var $qty = $(this).siblings(".qty-input");
            var currentVal = parseInt($qty.val(), 10);
            if (!isNaN(currentVal) && currentVal > 1) {
                $qty.val(currentVal - 1);
            }
        });
    });

    /*===========================================
        =        Woocommerce Payment Toggle         =
    =============================================*/
    $('.wc_payment_methods input[type="radio"]:checked')
        .siblings(".payment_box")
        .show();
    $('.wc_payment_methods input[type="radio"]').each(function () {
        $(this).on("change", function () {
            $(".payment_box").slideUp();
            $(this).siblings(".payment_box").slideDown();
        });
    });


    /*=============================================
        =    		project Active  	       =
    =============================================*/
    $(function () {
        var width = $(window).width();
        if (width > 991) {

            "use strict";

            var wind = $(window);

            wind.on('scroll', function () {
                $(".project-static-wrap13 .project-content").each(function () {
                    var bottom_of_object =
                        $(this).offset().top + $(this).outerHeight();
                    var bottom_of_window =
                        $(window).scrollTop() + $(window).height();
                    var tab_id = $(this).attr('data-tab');
                    if (bottom_of_window > bottom_of_object) {
                        $("#" + tab_id).addClass('current');
                        $(this).addClass('current');
                    } else {
                        $("#" + tab_id).removeClass('current');
                        $(this).removeClass('current');
                    }
                });
            });
        }
    });

    /*=============================================
        =          sticky           =
    =============================================*/
    $("#sticky_item").stick_in_parent();
    
    /*===========================================
        =        Project-slider-showcase         =
    =============================================*/
    jQuery(function () {
        const slider = jQuery(".project-slider-showcase");
        slider;
      
        slider.on("wheel", function (e) {
          e.preventDefault();
      
          if (e.originalEvent.deltaY < 0) {
            jQuery(this).slick("slickPrev");
          } else {
            jQuery(this).slick("slickNext");
          }
        });
    });
})(jQuery);
