/* ==========================================================================
   EFFITECH EQUIPMENTS TRADING L.L.C — Interactive Enhancements
   Zero dependencies, pure vanilla JS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    const navToggle = document.querySelector('.nav-toggle');
    const mobileNav = document.querySelector('.mobile-nav');

    /* --- Header Scroll State --- */
    const updateHeader = () => {
        if (!header) return;
        header.classList.toggle('scrolled', window.scrollY > 36);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    /* --- Mobile Drawer Toggle --- */
    if (navToggle && mobileNav) {
        const icon = navToggle.querySelector('i');
        const toggleMenu = (force) => {
            const open = typeof force === 'boolean' ? force : !mobileNav.classList.contains('open');
            mobileNav.classList.toggle('open', open);
            navToggle.setAttribute('aria-expanded', String(open));
            document.body.style.overflow = open ? 'hidden' : '';
            if (icon) {
                icon.className = open ? 'fas fa-times' : 'fas fa-bars';
            }
        };

        navToggle.addEventListener('click', () => toggleMenu());
        mobileNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => toggleMenu(false));
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 960) toggleMenu(false);
        });
    }

    /* --- Scroll Reveal Animations --- */
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length) {
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

            revealEls.forEach((el) => io.observe(el));
        } else {
            revealEls.forEach((el) => el.classList.add('is-visible'));
        }
    }

    /* --- Subtle Cursor Spotlight on Bento Cards --- */
    document.querySelectorAll('.bento-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mx', `${x}%`);
            card.style.setProperty('--my', `${y}%`);
        });
    });

    /* --- Toast Helper --- */
    const showToast = (message) => {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            toast.innerHTML = '<i class="fas fa-check-circle"></i><span></span>';
            document.body.appendChild(toast);
        }
        toast.querySelector('span').textContent = message;
        toast.classList.add('show');
        clearTimeout(showToast._timer);
        showToast._timer = setTimeout(() => toast.classList.remove('show'), 2600);
    };

    /* --- Copy-to-Clipboard Buttons --- */
    document.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.getAttribute('data-copy');
            try {
                await navigator.clipboard.writeText(value);
                showToast(`Copied: ${value}`);
            } catch {
                const temp = document.createElement('textarea');
                temp.value = value;
                temp.style.position = 'fixed';
                temp.style.opacity = '0';
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                temp.remove();
                showToast(`Copied: ${value}`);
            }
        });
    });

    /* --- Products Filter Bar --- */
    const filterPills = document.querySelectorAll('.filter-pill');
    const productGroups = document.querySelectorAll('.product-group');
    if (filterPills.length && productGroups.length) {
        filterPills.forEach((pill) => {
            pill.addEventListener('click', () => {
                const target = pill.getAttribute('data-filter');
                filterPills.forEach((p) => p.classList.remove('active'));
                pill.classList.add('active');

                productGroups.forEach((group) => {
                    const cat = group.getAttribute('data-category');
                    const show = target === 'all' || cat === target;
                    group.classList.toggle('is-hidden', !show);
                });
            });
        });
    }

    /* --- Product Image Fallback + Lightbox --- */
    const lightbox = document.querySelector('.lightbox');
    const lightboxImg = lightbox?.querySelector('img');
    const lightboxTitle = lightbox?.querySelector('.lightbox-title');
    const lightboxClose = lightbox?.querySelector('.lightbox-close');

    const closeLightbox = () => {
        if (!lightbox) return;
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
    };

    if (lightbox) {
        lightboxClose?.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeLightbox();
        });
    }

    document.querySelectorAll('.product-media').forEach((media) => {
        const img = media.querySelector('img');
        if (!img) return;

        const markFallback = () => media.classList.add('is-fallback');
        img.addEventListener('error', markFallback);
        if (img.complete && img.naturalWidth === 0) {
            markFallback();
        }

        media.addEventListener('click', () => {
            if (media.classList.contains('is-fallback') || !lightbox || !lightboxImg) return;
            lightboxImg.src = img.currentSrc || img.src;
            lightboxImg.alt = img.alt;
            if (lightboxTitle) {
                lightboxTitle.textContent = media.getAttribute('data-title') || img.alt || 'Product Preview';
            }
            lightbox.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    });

    /* --- Contact Page Mailto Inquiry Composer --- */
    const inquiryForm = document.getElementById('inquiry-form');
    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('inq-name')?.value.trim() || '';
            const company = document.getElementById('inq-company')?.value.trim() || '';
            const sector = document.getElementById('inq-sector')?.value || 'General Inquiry';
            const message = document.getElementById('inq-message')?.value.trim() || '';

            const subject = encodeURIComponent(`[${sector}] Inquiry from ${company || name}`);
            const body = encodeURIComponent(
                `Name: ${name}\nCompany: ${company || 'N/A'}\nSector / Category: ${sector}\n\nProject Details:\n${message}\n`
            );
            window.location.href = `mailto:SALES@EFFITECHEQUIPMENTS.COM?subject=${subject}&body=${body}`;
            showToast('Opening your email client...');
        });
    }
});

