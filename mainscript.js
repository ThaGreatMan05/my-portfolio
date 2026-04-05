

document.addEventListener('DOMContentLoaded', () => {  
initNavigation();
initTypingEffect();
initScrollAnimations();
initSkillBars();
initCounterAnimations();
initProjectFilter();
initGitHubRepos();
initcontactForm();
initBackToTOp();
initSmoothScroll();
});

function initNavigation(){
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        if(window.scrollY > 50){
            navbar.classList.add('scrolled');
        }else{
            navbar.classList.remove('scrolled');
        }
    });
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
     const sections = document.querySelectorAll('section');
     window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if(scrollY >= sectionTop){
                current = section.getAttribute('id');
        
        }
     });
        navLinks.forEach(link => {
            link.classList.remove('active');    
            if(link.getAttribute('href') === `#${current}`){
                link.classList.add('active');
            }       
        });
    });

    function initTypingEffect(){
        const typingElement = document.querySelector('.typing-text');
        const roles =['Full Stack Developer', 'PHP Developer', 'JavaScript Enthusiast'];
        let roleIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typingSpeed = 100;

        function type(){
            const currentRole = roles[roleIndex];
            if(isDeleting){
                typingElement.textContent = currentRole.substring(0, charIndex -1);
                charIndex--;
                typingSpeed = 50;
            }else{
                typingElement.textContent = currentRole.substring(0, charIndex +1);
                charIndex++;
                typingSpeed = 100;
            }
            if(!isDeleting && charIndex === currentRole.length){
                isDeleting = true;
                typingSpeed = 2000;
            }else if(isDeleting && charIndex === 0){
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                typingSpeed = 500;
            }
            setTimeout(type, typingSpeed);
        }   
        type();
    }
        


        function initScrollAnimations(){
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            };
            const observer = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if(entry.isIntersecting){
                        entry.target.classList.add('visible');
                    }
                });
            }, observerOptions);
            const animatelements = document.querySelectorAll('.section-header, .about-content, .skill-category, .project-card, .contact-content');
            animatelements.forEach(el =>{
                el.classList.add('fade-in');
                observer.observe(el);
            });

         }

    function initSkillBars() {
   	    const skillBars = document.querySelectorAll('.skill-progress');
   	    
   	    const observer = new IntersectionObserver((entries) => {
   	        entries.forEach(entry => {
   	            if (entry.isIntersecting) {
   	                const width = entry.target.getAttribute('data-width');
   	                entry.target.style.width = `${width}%`;
   	            }
   	        });
   	    }, { threshold: 0.5 });
   	
   	    skillBars.forEach(bar => observer.observe(bar));
   
        function initCounterAnimation() {
            const counters = document.querySelectorAll('.stat-number');
            const observer = new IntersectionObserver((entries) =>{
                entries.forEach(entry => {
                    if(entry.isIntersecting){
                        const counter = entry.target;
                        const target = parseInt(counter.getAttribute('data-count'));
                        animateCounter(counter, target);
                        observer.unobserve(counter);
                    }
                });
            }, { threshold: 0.5 });
            counters.forEach(counter => observer.observe(counter));
        }
        function animateCounter(counter, target){
            let count = 0;
            const increment = target / 50;
            const duration = 2000;
            const stepTime = duration/50;
            const timer = setInterval(() => {
                count += increment;
                if(count >= target){
                    counter.textContent = target + '+';
                    clearInterval(timer);   
                }else{
                    counter.textContent = Math.floor(count) + '+';
                }
            }, stepTime);

            }
        }

        function initProjectFilter() {
            const filterBtns = document.querySelectorAll('.filter-btn');
            const projectGrid = document.getElementById('project-grid');
            
            const projects = [{
                id: 1,
                title: 'Portfolio CMS',
                description: 'A custom content management system for creative professionals to showcase their work.',
                category: 'Full Stack',
                tags: ['PHP', 'MySQL','Postgree','JavaScript'],
                icon: 'fa-images',
                codeLink: '#',
                demoLink: '#'
                },
            {
                id: 2,
                title: 'E-commerce Platform',
                description: 'A full-featured online store with cart, checkout, and payment integration built with PHP and Javascript',
                category: 'fullstack',
                tags:['PHP','MYSQL', 'JavaScript'],
                icon: 'fa-shopping-cart',
                codeLink: '#',
                demoLink: '#'

            },
            {
                id:3,
                title:'REST API Service',
                description: 'A scalable REST API with authentication, rate limiting, and comprehensive documentation.',
                category: 'backend',
                tags: ['PHP', 'Node.js', 'MongoDB'],
                icon: 'fa-server',
                demoLink: '#',
                codeLink: '#'
            },
            {
                id: 4,
                title: 'Weather Dashboard',
                description: 'A beautiful weather application with location-based forecast and interactive maps. On going project',
                category: 'frontend',
                tags: ['JavaScript', 'Chart.js', 'OpenWeather API'],
                icon: 'fa-cloud-sun',
                demoLink: '#',
                codeLink: '#'
            },
            {
                id: 5, 
                title: 'Authentication System',
                description: 'Secure user authentication with OAuth, 2FA, and session management.',
                category: 'backend',
                tags: ['PHP', 'OAuth2','MySQL', 'Security'],
                icon: 'fa-lock',
                demoLink: '#',
                codeLink: '#'
            }


            
            ];
            renderProjects(projects);
            
            filterBtns.forEach(btn =>{
                btn.addEventListener('click',() => {
                    filterBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const filter = btn.getAttribute('data-filter');
                    const filteredProjects = filter === 'all'
                    ?projects:projects.filter(p => p.category === filter);
                });
            });

            function renderProjects(projects){
                const projectsGrid = document.getElementById('projectsGrid');
                projectGrid.innerHTML = projects.map(project =>`
                    <div class="project-card" data-category="${project.category}">
                    <div class="project-image">
                    <i class="fas ${project.icon}"></i>
                    <div class="project-overlay">
                    <a href="${project.demoLink}" class="project-link" title="viewDemo">
                     <i class="fas fa-external-link-alt"></i>
                    </a>
                    <a href="${project.codeLink}" class="project-link" title="View Code"></a>
                    <i class="fas fa-code"></i>
                    </a>
                    </div>
                    </div>
                    <div class="project-content">
                    <div class="project-tags">
                    ${project.tags.map(tag =>`<span class="project-tag">${tag}</span>`).join('')}
                    </div>
                    <h3>${project.title}</h3>
                    <p>${project.description}</p>
                    </div>
                    </div>
                    `).join('');         
            };

            function initGitHubRepos(){
                const reposGrid = document.getElementById('reposGrid');
                const username = 'ThaGreatMan05';

                fetch(`api/github.php?username=${username}`)
                .then(response => response.json())
                .then(data => {
                    if (data.error){
                        throw new Error(data.error);
                    }
                    renderRepos(data.slice(0,6));
                })
                .catch(error => {
                    console.error('Error fetching repos:', error);
                    rendersampleRepos();
                })
            }

            function renderRepos(repos) {
                const reposGrid = document.getElementById('reposGrid');
                if (repos.length ===0){
                    reposGrid.innerHTML = '<p class="loading-repos">No repositories found</p>';
                    return;
                }
                reposGrid.innerHTML = repos.map(repo => `
                  <a href="${repo.html_url}" target="_blank" class="repo-card">
                 <div class="repo-name">${repo.name}</div>
                 <div class="repo-description">${repo.description || 'No description available'}</div>
                 <div class="repo-stats">
                  <span><i class="fas fa-star"></i> ${repo.stargazers_count}</span>
                  <span><i class="fas fa-code-branch"></i> ${repo.forks_count}</span>
                    <span><i class="fas fa-circle" style="color: ${getLanguageColor(repo.language)}"></i> ${repo.language || 'N/A'}</span>
   	            </div>
   	             </a>
             `).join('');
            }

            function rendersampleRepos(){
                const sampleRepos =[
                    {
                        name: 'awesome-project',
                        description:'A collection of awesome web development resources and tools',
                        html_url: 'https://www.github.com/ThaGreatMan05',
                        stargazers_count: 128,
                        forks_count: 45,
                        language: 'Javascript'
                    },
                    {
                        name: 'php-framework',
                        description: 'Lightweight PHP framework for rapid application development',
                        html_url: 'https://www.github.com/ThaGreatMan05',
                        stargazers_count: 89,
                        forks_count: 32,
                        language: 'php'
                    },
                    {
                        name: 'api-boilerplate',
                        description: 'Restful API boilerplate with authentication and best practices rate limiting',
                        html_url: 'https://www.github.com/ThaGreatMan05',
                        stargazers_count: 167,
                        forks_count: 53,
                        language: 'Node.js'
                    }
                ]

                renderRepos(sampleRepos);
            }

            function getLanguageColor(language){
                const colors = {
                    'JavaScript': '#f1e05a',
                    'PHP': '#4F5D95',
                    'Node.js': '#68A063',
                    'css': '#563d7c',
                    'html': '#e34c26',
                    
                };
                return colors[language] || '#8b949e';
            }
                
            function initContactForm(){
                const form = document.getElementById('contactForm');
                const formMessage = document.getElementById('formMessage');

                function showMessage(type, message) {
                    formMessage.textContent = message;
                    formMessage.className = `form-message ${type}`;
                    setTimeout(() => {
                        formMessage.className = 'form-message';
                    }, 5000);
                }

                form.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const submitBtn = form.querySelector('button[type="submit"]');
                    const originalText = submitBtn.innerHTML;

                    submitBtn.disabled = true;
                    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>sending...';
                    const formData = new FormData(form);
                    try{
                        const response = await fetch('api/contact.php', {
                             method: 'POST',
                             body: formData
                        });
                    const result = await response.json();
                    if(result.success){
                        showMessage('successful',result.message);
                        form.reset();
                    }else{
                        showMessage('error', result.message || 'Something went wrong. kinldy try again later.');
                    }
                    } catch (error){
                        showMessage('error', 'An error occurred while sending your message. Please try again later.');
                        console.error('Form Submission error:', error);
                    }finally{
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalText;
                    }
                });
            }

               function initBackToTop(){
                const backToTopBtn = document.getElementById('backToTop');
                window.addEventListener('scroll', () => {
                    if(window.scrollY > 500){
                        backToTopBtn.classList.add('visible');
                    }else{
                        backToTopBtn.classList.remove('visible');
                    }
                });

                backToTop.addEventListener('click', () => { 
                    window.scrollTo({
                        top:0,
                        behavior: 'smooth'
                    });

               });
            }

            function initSmoothScroll(){
                document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                    anchor.addEventListener('click', function(e){
                        e.preventDefault();
                        const target = document.querySelector(this.getAttribute('href'));
                        if(target){
                            const offsetTop = target.offsetTop - 80;
                            window.scrollTo({
                                top: offsetTop,
                                behavior: 'smooth'
                            });
                        }
                    });
                });
            }

            function debounce(func, wait){
                let timeout;
                return function executedFunction(...args){
                    const later = () => {
                        clearTimeout(timeout);
                        func(...args);
                    };
                    clearTimeout(timeout);
                    timeout = setTimeout(later, wait);
                };
            }

            function throttle(func, limit){
                let inThrottle;
                return function(...args){
                    if(!inThrottle){
                        func(...args);
                        inThrottle = true;
                        setTimeout(() => {
                            inThrottle = false;
                        }, limit);
                    }
                };
            }

            window.addEventListener('scroll', throttle(() => {
                const scrolled = window.pageYOffset;
                const orbs = document.querySelectorAll('gradient-orb');
                orbs.forEach((orb, index) => {
                    const speed = 0.5 + (index * 0.2);
                    orb.style.transform = `translateY(${scrolled * speed}px)`;
                });
            },16));

            function preloadImages(){
                const images = document.querySelectorAll('img[data-src]');
                images.forEach(img => {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }); 
            }

            window.addEventListener('load', preloadImages);

            console.log('%c Welcome to my portfolio! Explore my projects, skills, and experience. Feel free to connect with me on GitHub or send me a message through the contact form. Thank you for visiting!', 'font-size:20px; font-weight: bold; color: #6366f1;');
            console.log('%c Note: This portfolio is a work in progress. Some sections may be under construction or contain placeholder content. Stay tuned for updates feel free to reach out if you want to collaborate!', 'font-size:16px; color: #a1a1aa;');
            console.log('%c🚀 Let\'s build something amazing together!', 'font-size: 14px; font-weight: bold; color: #06b6d4;');

