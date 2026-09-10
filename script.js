/**
 * DevArchitect - Modern Personal Portfolio JavaScript
 * Core script implementing smooth scroll navigation, mobile menu, viewport progress bars, 
 * interactive project filter, contact form submit logic, and micro-interactions.
 * 
 * Well-documented for direct customization and GitHub Pages deployment.
 */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 1. Initializations & Consts
    // -------------------------------------------------------------------------
    const nav = document.querySelector('nav');
    const menuToggle = document.getElementById('menu-toggle');
    const closeDrawer = document.getElementById('close-drawer');
    const drawer = document.getElementById('mobile-drawer');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const navLinks = document.querySelectorAll('nav a');
    const drawerLinks = drawer.querySelectorAll('nav a');
    const sections = document.querySelectorAll('section');
    const contactForm = document.querySelector('#contact form');
    const projectFilterButtons = document.querySelectorAll('.project-filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    // -------------------------------------------------------------------------
    // 2. Typewriter Header Effect in Hero Section
    // -------------------------------------------------------------------------
    const typoText = document.getElementById('typewriter-text');
    if (typoText) {
        const words = ['Architectural', 'Performant', 'Tailored', 'Distributed', 'Elegant'];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let currentString = '';

        function type() {
            const currentWord = words[wordIndex];
            
            if (isDeleting) {
                currentString = currentWord.substring(0, charIndex - 1);
                charIndex--;
            } else {
                currentString = currentWord.substring(0, charIndex + 1);
                charIndex++;
            }

            typoText.textContent = currentString;

            let typeSpeed = isDeleting ? 40 : 100;

            if (!isDeleting && currentString === currentWord) {
                typeSpeed = 1500; // Pause at end of word
                isDeleting = true;
            } else if (isDeleting && currentString === '') {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typeSpeed = 400; // Pause before typing next word
            }

            setTimeout(type, typeSpeed);
        }
        // Start typewriter sequence
        setTimeout(type, 800);
    }

    // -------------------------------------------------------------------------
    // 3. Scroll Reveal Engine (Intersection Observer)
    // -------------------------------------------------------------------------
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it is the skills page, trigger progress bar loads
                if (entry.target.id === 'skills') {
                    animateProgressBars();
                }
                
                // Unobserve once revealed to optimize browser paint cycles
                observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null,
        threshold: 0.12, // Element is 12% visible
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe all components carrying the "reveal" class
    document.querySelectorAll('.reveal').forEach(el => {
        revealObserver.observe(el);
    });

    // Also observe the entire Skills section to trigger progress bar animations
    const skillsSection = document.getElementById('skills');
    if (skillsSection) {
        revealObserver.observe(skillsSection);
    }

    // -------------------------------------------------------------------------
    // 4. Progress Bars Viewport Animator
    // -------------------------------------------------------------------------
    function animateProgressBars() {
        const progressBars = document.querySelectorAll('.progress-fill');
        progressBars.forEach(bar => {
            const targetWidth = bar.getAttribute('data-percentage');
            bar.style.width = targetWidth;
        });
    }

    // -------------------------------------------------------------------------
    // 5. Active Link Highlight Tracker
    // -------------------------------------------------------------------------
    const activeLinkObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                
                // Update Desktop navigation items
                navLinks.forEach(link => {
                    const href = link.getAttribute('href');
                    if (href === `#${id}`) {
                        link.classList.add('text-primary', 'font-bold', 'border-b-2', 'border-primary', 'pb-1');
                        link.classList.remove('text-on-surface-variant', 'font-medium');
                    } else {
                        link.classList.remove('text-primary', 'font-bold', 'border-b-2', 'border-primary', 'pb-1');
                        link.classList.add('text-on-surface-variant', 'font-medium');
                    }
                });

                // Update Mobile drawer items
                drawerLinks.forEach(link => {
                    const href = link.getAttribute('href');
                    if (href === `#${id}`) {
                        link.classList.add('bg-primary-container', 'text-on-primary-container');
                        link.classList.remove('text-on-surface-variant');
                    } else {
                        link.classList.remove('bg-primary-container', 'text-on-primary-container');
                        link.classList.add('text-on-surface-variant');
                    }
                });
            }
        });
    }, {
        root: null,
        threshold: 0.35, // Trigger when 35% of section is inside viewport
        rootMargin: '-80px 0px -20% 0px' // Compensate top-bar space
    });

    sections.forEach(section => {
        activeLinkObserver.observe(section);
    });

    // -------------------------------------------------------------------------
    // 6. Mobile Drawer Logic
    // -------------------------------------------------------------------------
    function openMobileMenu() {
        if (drawer) {
            drawer.classList.remove('translate-x-full');
            if (drawerOverlay) drawerOverlay.classList.add('active');
            document.body.style.overflow = 'hidden'; // Lock background scroll
        }
    }

    function closeMobileMenu() {
        if (drawer) {
            drawer.classList.add('translate-x-full');
            if (drawerOverlay) drawerOverlay.classList.remove('active');
            document.body.style.overflow = ''; // Unlock background scroll
        }
    }

    if (menuToggle) menuToggle.addEventListener('click', openMobileMenu);
    if (closeDrawer) closeDrawer.addEventListener('click', closeMobileMenu);
    if (drawerOverlay) drawerOverlay.addEventListener('click', closeMobileMenu);

    // Auto-close drawer upon click of any mobile anchor link
    drawerLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // Sticky Topbar Shadow styling updates during scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            nav.classList.add('shadow-md', 'border-b-pink-500/10');
            nav.classList.remove('border-b-border-subtle');
        } else {
            nav.classList.remove('shadow-md', 'border-b-pink-500/10');
            nav.classList.add('border-b-border-subtle');
        }
    });

    // -------------------------------------------------------------------------
    // 7. Dynamic Project Cards Filter
    // -------------------------------------------------------------------------
    if (projectFilterButtons.length > 0) {
        projectFilterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active state class on filter buttons
                projectFilterButtons.forEach(b => {
                    b.classList.remove('bg-primary-container', 'text-white', 'shadow-md');
                    b.classList.add('bg-gray-100', 'text-slate-gray');
                });
                btn.classList.add('bg-primary-container', 'text-white', 'shadow-md');
                btn.classList.remove('bg-gray-100', 'text-slate-gray');

                const filterValue = btn.getAttribute('data-filter');

                // Animate showing/hiding cards
                projectCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    if (filterValue === 'all' || cardCategory === filterValue) {
                        card.style.display = 'block';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.95)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }
// -------------------------------------------------------------------------
    // 8. Contact Form Handling (Validation, Submission & UI Feedback)
    // -------------------------------------------------------------------------
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Retrieve form fields
            const nameInput = contactForm.querySelector('input[type="text"]');
            const emailInput = contactForm.querySelector('input[type="email"]');
            const messageInput = contactForm.querySelector('textarea');
            const submitBtn = contactForm.querySelector('button[type="submit"]');

            // Quick Client Validation
            let hasError = false;

            if (!nameInput.value.trim()) {
                showError(nameInput, 'Name is required');
                hasError = true;
            } else {
                clearError(nameInput);
            }

            if (!emailInput.value.trim() || !validateEmail(emailInput.value)) {
                showError(emailInput, 'Enter a valid email address');
                hasError = true;
            } else {
                clearError(emailInput);
            }

            if (!messageInput.value.trim()) {
                showError(messageInput, 'Message cannot be empty');
                hasError = true;
            } else {
                clearError(messageInput);
            }

            if (hasError) return;

            // Trigger visual submission loading state
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <span class="inline-block animate-spin mr-2">✦</span> Sending Message...
            `;

            // Pack the form data for Netlify
            const formData = new FormData(contactForm);

            // ACTUAL NETWORK REQUEST TO NETLIFY
            fetch("/", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams(formData).toString(),
            })
            .then(() => {
                // Success State
                submitBtn.innerHTML = `
                    <span class="material-symbols-outlined text-sm">check_circle</span> Message Sent Successfully!
                `;
                submitBtn.classList.remove('bg-primary-container');
                submitBtn.classList.add('bg-green-600');

                // Clear input fields (contactForm.reset() is cleaner)
                contactForm.reset();

                // Show a modern visual success notification toast
                if(typeof showToast === 'function') {
                    showToast('Your message has been delivered. I will reach out soon!');
                }

                // Reset button after 4 seconds
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                    submitBtn.classList.remove('bg-green-600');
                    submitBtn.classList.add('bg-primary-container');
                }, 4000);
            })
            .catch((error) => {
                // Error State
                console.error('Form submission error:', error);
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
                if(typeof showToast === 'function') {
                     showToast('Oops! There was a problem submitting your form.');
                } else {
                     alert('Oops! There was a problem submitting your form.');
                }
            });
        });
    }

    // Standard email validator helper
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }

    // Display inline field errors elegantly
    function showError(inputField, errorMessage) {
        const wrapper = inputField.parentElement;
        let errorMsgEl = wrapper.querySelector('.inline-error');
        
        inputField.classList.add('border-red-500', 'focus:ring-red-500');
        
        if (!errorMsgEl) {
            errorMsgEl = document.createElement('p');
            errorMsgEl.className = 'inline-error text-red-500 text-xs mt-1 font-medium';
            wrapper.appendChild(errorMsgEl);
        }
        errorMsgEl.textContent = errorMessage;
    }

    // Reset inline field errors
    function clearError(inputField) {
        const wrapper = inputField.parentElement;
        const errorMsgEl = wrapper.querySelector('.inline-error');
        
        inputField.classList.remove('border-red-500', 'focus:ring-red-500');
        if (errorMsgEl) {
            wrapper.removeChild(errorMsgEl);
        }
    }

    // Custom non-intrusive Toast component
    function showToast(message) {
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.className = 'fixed bottom-8 right-8 z-[100] flex flex-col gap-3 pointer-events-none';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = 'bg-slate-900 border-l-4 border-l-primary text-white p-4 rounded-lg shadow-xl translate-y-10 opacity-0 transition-all duration-500 pointer-events-auto flex items-center gap-3 max-w-sm';
        toast.innerHTML = `
            <span class="material-symbols-outlined text-primary">notifications</span>
            <span class="text-sm font-medium">${message}</span>
            <button class="ml-auto text-white/50 hover:text-white" onclick="this.parentElement.remove()">✕</button>
        `;

        toastContainer.appendChild(toast);

        // Slide up and Fade-in toast
        setTimeout(() => {
            toast.classList.remove('translate-y-10', 'opacity-0');
        }, 100);

        // Dismiss programmatically after 6 seconds
        setTimeout(() => {
            toast.classList.add('translate-y-10', 'opacity-0');
            setTimeout(() => {
                toast.remove();
            }, 500);
        }, 6000);
    }
});
