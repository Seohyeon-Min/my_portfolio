// 프로젝트 템플릿 렌더러
// URL 파라미터에서 프로젝트 ID를 가져와서 해당 프로젝트를 렌더링합니다

// ?lang=ko / ?lang=en in any page's URL picks the language for this tab only (sessionStorage), so the
// kr/ shortcut stays Korean across pages without changing what the plain URLs open in next time.
(function () {
  const lang = new URLSearchParams(window.location.search).get('lang');
  if (lang !== 'ko' && lang !== 'en') return;
  sessionStorage.setItem('portfolio-language-session', lang);
  // Drop it from the address bar, so the language toggle still wins after a reload.
  const url = new URL(window.location.href);
  url.searchParams.delete('lang');
  history.replaceState(history.state, '', url.pathname + url.search + url.hash);
})();

(function() {
  'use strict';

  function t(en, ko) {
    return ((sessionStorage.getItem('portfolio-language-session') || localStorage.getItem('portfolio-language')) || 'en') === 'ko' ? ko : en;
  }

  // Swipe-left/right to go next/prev on mobile, without hijacking vertical scroll or pinch-zoom.
  function attachSwipeNav(el, onPrev, onNext) {
    if (!el || el.dataset.swipeBound) return;
    el.dataset.swipeBound = 'true';
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const THRESHOLD = 40;
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (!tracking) return;
      tracking = false;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > THRESHOLD) {
        if (dx < 0) onNext(); else onPrev();
      }
    }, { passive: true });
  }

  function getPreferredTrack() {
    const queryTrack = new URLSearchParams(window.location.search).get('track');
    const savedTrack = localStorage.getItem('portfolio-track');
    const track = ['graphics', 'shaderart', 'software', 'product'].includes(queryTrack)
      ? queryTrack
      : (['graphics', 'shaderart', 'software', 'product'].includes(savedTrack) ? savedTrack : 'graphics');
    localStorage.setItem('portfolio-track', track);
    return track;
  }

  // URL에서 프로젝트 ID 추출
  function getProjectId() {
    const path = window.location.pathname;
    const filename = path.split('/').pop().replace('.html', '');
    return filename;
  }

  // 프로젝트 데이터 가져오기
  function getProjectData(projectId) {
    if (!projectsData || !projectsData[projectId]) {
      console.error('프로젝트 데이터를 찾을 수 없습니다:', projectId);
      return null;
    }
    const project = projectsData[projectId];
    const language = (sessionStorage.getItem('portfolio-language-session') || localStorage.getItem('portfolio-language')) || 'en';
    const localized = project.localized && project.localized[language];
    return localized ? { ...project, ...localized } : project;
  }

  // 헤더 렌더링
  function renderHeader(project) {
    // 페이지 타이틀 설정
    if (project.pageTitle) {
      document.title = project.pageTitle;
    }

    document.body.classList.add('project-detail-page');
    document.body.dataset.project = getProjectId();
    document.body.dataset.track = getPreferredTrack();
    if (!document.querySelector('link[data-case-font]')) {
      const fontLink = document.createElement('link');
      fontLink.rel = 'stylesheet';
      fontLink.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Noto+Sans+KR:wght@400;500;600;700;800&display=swap';
      fontLink.dataset.caseFont = '';
      document.head.appendChild(fontLink);
    }
    const track = getPreferredTrack();
    const { file: resumeFile, label: resumeLabel } = (typeof RESUME_BY_TRACK !== 'undefined' && RESUME_BY_TRACK[track])
      || { file: 'Resume_Activision_Tech_Art.pdf', label: 'TECH ART RESUME ↗' };
    const navbar = document.querySelector('.navbar');
    if (navbar) {
      navbar.innerHTML = `
        <a class="project-brand" href="../index.html?track=${track}#proof"><i></i><span>MIN SEOHYEON</span></a>
        <nav class="navbar-menu">
          <a href="../index.html?track=${track}#proof">PROOF REEL</a>
          <a href="../index.html?track=${track}#archive">ALL PROJECTS</a>
          <a href="../docs/${resumeFile}" target="_blank" rel="noopener">${resumeLabel}</a>
        </nav>
      `;
    }
  }

  // 게임/기획 프로젝트용 Hero 섹션 렌더링
  function renderGameHero(project) {
    const heroSection = document.querySelector('.video-hero');
    if (!heroSection) return;

    // 타이틀 섹션 ID 추가
    heroSection.id = 'title';

    // itch.io 링크 옆에 스팀 페이지 버튼도 나란히 두기 위한 헬퍼. heroLink(itch.io)와
    // steamLink 둘 다 있으면 두 버튼을 한 줄에, 하나만 있으면 그 하나만 렌더링한다.
    const heroActionsHTML = (project.heroLink || project.steamLink) ? `
      <div class="hero-title-actions">
        ${project.heroLink ? `<a class="hero-title-link hero-title-link--image" href="${project.heroLink}" target="_blank" rel="noopener" aria-label="${t('Play ' + project.title + ' on itch.io', 'itch.io에서 ' + project.title + ' 플레이')}"><span>${t('PLAY ON ITCH.IO ↗', 'ITCH.IO에서 플레이 ↗')}</span></a>` : ''}
        ${project.steamLink ? `<a class="hero-title-link hero-title-link--image hero-title-link--steam" href="${project.steamLink}" target="_blank" rel="noopener" aria-label="${t('View ' + project.title + ' on Steam', 'Steam에서 ' + project.title + ' 보기')}"><span>${t('STEAM PAGE ↗', '스팀 페이지 ↗')}</span></a>` : ''}
      </div>
    ` : '';

    // Hero 미디어 설정 - 기존 내용을 완전히 교체
    if (project.heroType === 'youtube') {
      const youtubeId = project.youtubeId || project.heroMedia;
      heroSection.innerHTML = `
        <iframe class="hero-youtube" src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&loop=1&playlist=${youtubeId}&controls=1&playsinline=1&rel=0&modestbranding=1" title="${project.title} gameplay video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
        <div class="video-overlay video-overlay--youtube">
          <h1 class="${project.heroTitleClass || 'game-title'}">${project.title}</h1>
          <p class="${project.heroSubtitleClass || 'game-subtitle'}">${project.subtitle}</p>
        </div>
      `;
    } else if (project.heroType === 'video') {
      // Reuses heroActionsHTML (itch.io + Steam side by side) instead of the old single
      // itch-only link wrapping the title — that older version had no Steam button at all,
      // so a project with both links (Street Typer) silently lost the Steam button the moment
      // its hero switched from an image to a video.
      heroSection.innerHTML = `
        <video src="${project.heroMedia}" autoplay muted loop playsinline preload="auto" ${project.heroPoster ? `poster="${project.heroPoster}"` : ''}></video>
        <div class="video-overlay">
          <h1 class="${project.heroTitleClass || 'game-title'}">${project.title}</h1>
          ${heroActionsHTML}
          <p class="${project.heroSubtitleClass || 'game-subtitle'}">${project.subtitle}</p>
        </div>
      `;
      const heroVideo = heroSection.querySelector('video');
      if (heroVideo) {
        heroVideo.muted = true;
        // 자동재생이 막히거나 로드에 실패하면 원인이 적힌 재생 버튼을 보여주고, 첫 사용자 입력 때 한 번 더 재시도한다.
        const removeFallback = () => { const b = heroSection.querySelector('.hero-video-fallback'); if (b) b.remove(); };
        const playLabel = t('▶ Play video', '▶ 영상 재생');
        // 실패했을 때 서버가 이 영상 주소에 실제로 뭐라고 답하는지 같이 보여준다 (404인지, 형식 문제인지 구분하기 위함).
        const describeFailure = () => {
          const parts = [];
          if (heroVideo.error) parts.push('media error ' + heroVideo.error.code + (heroVideo.error.message ? ': ' + heroVideo.error.message : ''));
          return fetch(heroVideo.currentSrc || heroVideo.src, { method: 'HEAD' })
            .then(r => parts.push(`HTTP ${r.status} ${r.headers.get('content-type') || 'no-type'} ${r.headers.get('content-length') || '?'}B ranges:${r.headers.get('accept-ranges') || 'none'}`))
            .catch(() => parts.push('HEAD request failed'))
            .then(() => parts.join(' · '));
        };
        const showFallback = (reason, extra) => {
          if (heroSection.querySelector('.hero-video-fallback')) return;
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'hero-video-fallback';
          const label = document.createElement('span');
          label.textContent = `${playLabel} (${reason})`;
          const detail = document.createElement('small');
          button.append(label, detail);
          button.addEventListener('click', () => {
            heroVideo.muted = true;
            heroVideo.play().then(removeFallback).catch(err => { label.textContent = `${playLabel} (${(err && err.name) || err})`; });
          });
          heroSection.appendChild(button);
          describeFailure().then(text => { detail.textContent = [text, extra].filter(Boolean).join(' · '); });
        };
        // 일부 로컬 서버는 <video>가 보내는 Range 요청을 제대로 처리하지 못해 정상 파일도 "Format error"로 실패한다.
        // Range 없이 전체를 받아 blob으로 재생하는 우회를 한 번 시도하고, 그래도 실패하면 원인을 적은 버튼을 보여준다.
        let blobAttempt = null;
        let usingBlob = false;
        const playViaBlob = () => blobAttempt || (blobAttempt = fetch(heroVideo.currentSrc || heroVideo.getAttribute('src'))
          .then(response => { if (!response.ok) throw new Error('GET HTTP ' + response.status); return response.blob(); })
          .then(blob => { usingBlob = true; heroVideo.src = URL.createObjectURL(blob); heroVideo.muted = true; return heroVideo.play(); }));
        const handleFailure = reason => {
          if (usingBlob) { showFallback(reason, 'blob playback failed'); return; }
          playViaBlob().catch(err => showFallback(reason, 'blob fallback: ' + ((err && err.message) || err)));
        };
        const tryPlay = () => heroVideo.play().catch(err => {
          const name = (err && err.name) || 'blocked';
          return name === 'NotSupportedError' ? handleFailure(name) : showFallback(name);
        });
        tryPlay();
        heroVideo.addEventListener('canplay', () => { if (heroVideo.paused) tryPlay(); }, { once: true });
        heroVideo.addEventListener('playing', removeFallback);
        heroVideo.addEventListener('error', () => handleFailure('media error ' + (heroVideo.error ? heroVideo.error.code : '?')));
        ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(name => {
          window.addEventListener(name, () => { if (heroVideo.paused) heroVideo.play().catch(() => {}); }, { once: true, passive: true });
        });
      }
    } else if (project.heroType === 'image') {
      heroSection.innerHTML = `
        ${project.heroLink && project.heroImageContainsTitle ? `<a class="hero-media-link" href="${project.heroLink}" target="_blank" rel="noopener" aria-label="${t('Play ' + project.title + ' on itch.io', 'itch.io에서 ' + project.title + ' 플레이')}"><img src="${project.heroMedia}" alt="${project.title} title art" class="bird-image"></a>` : `<img src="${project.heroMedia}" alt="${project.title} Poster" class="bird-image">`}
        <div class="video-overlay">
          ${project.heroImageContainsTitle ? `<h1 class="visually-hidden">${project.title}</h1>${heroActionsHTML}` : (project.heroLink ? `<a class="hero-title-link" href="${project.heroLink}" target="_blank" rel="noopener" aria-label="${t('Play ' + project.title + ' on itch.io', 'itch.io에서 ' + project.title + ' 플레이')}"><h1 class="${project.heroTitleClass || 'game-title'}">${project.title}</h1><span>${t('PLAY ON ITCH.IO ↗', 'ITCH.IO에서 플레이 ↗')}</span></a>` : `<h1 class="${project.heroTitleClass || 'game-title'}">${project.title}</h1>`)}
          <p class="${project.heroSubtitleClass || 'game-subtitle'}">${project.subtitle}</p>
        </div>
      `;
    }
  }

  function renderConceptComparison(project) {
    if (!project.conceptComparison) return;
    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;
    const anchor = roundedSection.querySelector('.trailer-section') || roundedSection.querySelector('.experience-section');
    if (!anchor) return;
    const comparison = project.conceptComparison;
    const html = `
      <section class="concept-build-section">
        <div class="concept-build-heading">
          <div><span class="case-label">${comparison.eyebrow}</span><h2>${comparison.title}</h2></div>
          <p>${comparison.description}</p>
        </div>
        <div class="concept-build-grid">
          <figure><div class="concept-build-media"><img src="${comparison.concept.src}" alt="${comparison.concept.alt}"></div><figcaption><b>01</b><span>${comparison.concept.label}</span></figcaption></figure>
          <figure><div class="concept-build-media"><img src="${comparison.build.src}" alt="${comparison.build.alt}"></div><figcaption><b>02</b><span>${comparison.build.label}</span></figcaption></figure>
        </div>
        <div class="concept-build-proof">${comparison.proof}</div>
      </section>`;
    anchor.insertAdjacentHTML('afterend', html);
  }

  // Overview & Features 렌더링
  function renderOverview(project) {
    const mainContent = document.querySelector('.main-content');
    if (!mainContent) return;

    if (project.hideOverview) {
      mainContent.querySelector('.main-background-section')?.remove();
      return;
    }

    if (!project.overview && !project.features) return;

    let overviewHTML = '';

    // Overview 섹션
    if (project.overview) {
      // A project can provide its own label when it is not a game even if it reuses the
      // game-page shell (for example, a Geometry Nodes tool case study).
      const overviewLabel = project.overviewLabel || (project.type === 'game' ? t('Game Overview', '게임 소개') : t('Overview', 'Overview'));
      const featuresLabel = project.featuresLabel || t('Features', '특징');
      // overviewImage가 있으면 Overview/Features 옆에 표시
      const overviewImage = project.overviewImage || project.characterImage;

      if (overviewImage) {
        overviewHTML += `
          <section class="main-background-section">
            <div class="info-section">
              <div class="left-image">
                <img src="${overviewImage}" alt="Overview Image">
              </div>
              <div class="right-text">
                <h2>${overviewLabel}</h2>
                <p>${project.overview}</p>
                ${project.features ? `
                  <h2>${featuresLabel}</h2>
                  <ul>
                    ${project.features.map(f => `<li>${f}</li>`).join('')}
                  </ul>
                ` : ''}
              </div>
            </div>
          </section>
        `;
      } else {
        // 이미지가 없는 경우
        overviewHTML += `
          <section class="main-background-section">
            <div class="bottom-text">
              <h2>${overviewLabel}</h2>
              <p>${project.overview}</p>
              ${project.features ? `
                <h2>${featuresLabel}</h2>
                <ul>
                  ${project.features.map(f => `<li>${f}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          </section>
        `;
      }
    }

    // 기존 main-background-section이 있으면 교체, 없으면 추가
    const existingSection = mainContent.querySelector('.main-background-section');
    if (existingSection && overviewHTML) {
      existingSection.outerHTML = overviewHTML;
    } else if (overviewHTML) {
      mainContent.insertAdjacentHTML('afterbegin', overviewHTML);
    }
  }

  // My Role 섹션 렌더링 (강조)
  function renderMyRole(project) {
    const myRole = project.myRole || project.experience;
    if (!myRole) return;
    const defaultTools = {
      '00_NewManzo': 'C# · FMOD · HLSL · Clip Studio Paint · Aseprite · GitHub',
      '01_Manzo': 'C++ · OpenGL · GLSL · Custom Engine · Clip Studio Paint · GitHub',
      '03_DoubleHit': 'C++ · GLSL · OpenGL · Spriter Pro · Clip Studio Paint · GitHub',
      '04_BirdStrike': 'C++ · Clip Studio Paint · Cakewalk · raylib · GitHub',
      '05_ThinkThink': 'Unity · HLSL · C# · GitHub',
      '06_StreetTyper': 'C# · Unity · Spriter Pro · 2D Rigging · Animation · HLSL · Clip Studio Paint · GitHub',
      '07_TooHot': 'C# · Unity · HLSL · GitHub',
      'Dangling': 'Unity · C#',
      'PlushProduction': 'Clip Studio Paint · Notion',
      '01_hello': 'WebGL · JavaScript · GLSL · GitHub',
      '02_meshes': 'WebGL · JavaScript · GLSL · GitHub',
      '03_fog': 'WebGL · JavaScript · GLSL · GitHub',
      '04_toon': 'WebGL · JavaScript · GLSL · GitHub',
      '05_shadow': 'WebGL · JavaScript · GLSL · GitHub',
      '06_value': 'WebGL · JavaScript · GLSL · GitHub',
      '07_gradient': 'WebGL · JavaScript · GLSL · GitHub',
      '08_demo_fun': 'WebGL · JavaScript · GLSL · GitHub'
    };
    const tools = project.tools || project.projectDetails?.tool || defaultTools[getProjectId()];

    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;

    const myRoleHTML = `
      <section class="experience-section my-role-section">
        <h2 class="highlighted-title">My Role</h2>
        <div class="my-role-card">
          <div class="my-role-header">
            <h3 class="my-role-title">${myRole.role}</h3>
            <span class="my-role-period">${myRole.period}</span>
          </div>
          ${tools ? `<p class="my-role-tools"><strong>${t('Technical Stack', '기술 스택')}</strong> · ${tools}</p>` : ''}
          <p class="my-role-description">${myRole.description}</p>
        </div>
      </section>
    `;

    const mainContent = document.querySelector('.main-content');
    if (mainContent) mainContent.insertAdjacentHTML('afterbegin', myRoleHTML);
  }

  // Experience 섹션 렌더링 (총 요약용 - 항상 표시)
  function renderExperience(project) {
    if (!project.experience) return;

    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;
    const toolsByProject = {
      '00_NewManzo': 'C# · FMOD · HLSL · Clip Studio Paint · Aseprite',
      '01_Manzo': 'C++ · OpenGL · GLSL · Custom Engine',
      '06_StreetTyper': 'C# · Unity · Spriter Pro · 2D Rigging · Animation · HLSL · Clip Studio Paint'
    };
    const tools = project.tools || project.projectDetails?.tool || toolsByProject[getProjectId()];

    const experienceHTML = `
      <section class="experience-section">
        <h2 class="highlighted-title">Roles</h2>
        <div class="timeline-item2">
          <div class="timeline-icon2"></div>
          <div class="timeline-content2">
            <h3>
              ${project.experience.role}
            </h3>
            ${tools ? `<p class="my-role-tools"><strong>${project.toolsLabel ? t(project.toolsLabel.en, project.toolsLabel.ko) : t('Technical Stack', '기술 스택')}</strong>: ${tools}</p>` : ''}
          </div>
        </div>
      </section>
    `;

    roundedSection.insertAdjacentHTML('afterbegin', experienceHTML);
  }

  // 모든 프로젝트에서 역할과 기간을 히어로 바로 아래에 먼저 보여준다.
  // 나머지 섹션이 Experience를 기준으로 렌더링되므로 모든 렌더링이 끝난 뒤 호출한다.
  function placeExperience(project) {
    const mainContent = document.querySelector('.main-content');
    const experienceSection = document.querySelector('.experience-section');
    if (!mainContent || !experienceSection) return;

    experienceSection.classList.add('experience-section--hero-adjacent');
    mainContent.insertAdjacentElement('afterbegin', experienceSection);
  }

  // 트레일러 섹션 렌더링 (Experience 바로 밑, 첫 번째 트레일러만)
  function renderTrailer(project) {
    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;

    const experienceSection = roundedSection.querySelector('.experience-section');
    if (!experienceSection) return;

    // 첫 번째 트레일러만 표시
    if (project.trailers && project.trailers.length > 0) {
      const firstTrailer = project.trailers[0];
      const trailerHTML = `
        <section class="trailer-section" id="trailer">
          <h2 class="highlighted-title">${t('Trailer', '트레일러')}</h2>
          <div class="trailer-container">
            <video class="responsive-video" controls ${firstTrailer.poster ? `poster="${firstTrailer.poster}"` : ''}>
              <source src="${firstTrailer.src}" type="video/mp4">
              ${t('Your browser does not support video.', '브라우저가 video 태그를 지원하지 않습니다.')}
            </video>
          </div>
          ${firstTrailer.label ? `<p>${firstTrailer.label}</p>` : ''}
        </section>
      `;

      experienceSection.insertAdjacentHTML('afterend', trailerHTML);
    }
  }

  // 갤러리 섹션 렌더링 (이미지와 비디오 모두 포함)
  function renderVideoGallery(project) {
    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;

    const trailerSection = roundedSection.querySelector('.trailer-section');
    const insertAfter = trailerSection || roundedSection.querySelector('.experience-section');
    if (!insertAfter) return;

    // 나머지 트레일러와 모든 비디오 수집
    const remainingTrailers = project.trailers && project.trailers.length > 1 ? project.trailers.slice(1) : [];
    const allVideos = [...remainingTrailers, ...(project.videos || [])];
    
    // 이미지 수집 (gallery가 있으면)
    const allImages = project.gallery && project.gallery.images ? project.gallery.images : [];
    
    // 모든 미디어 아이템 수집
    const allMedia = [];
    let mediaIndex = 1;
    
    // 비디오 추가
    allVideos.forEach(video => {
      allMedia.push({
        type: 'video',
        src: video.src || video,
        poster: video.poster || null,
        title: video.title || video.label || '',
        index: mediaIndex++
      });
    });
    
    // 이미지 추가
    allImages.forEach(img => {
      allMedia.push({
        type: 'image',
        src: img.src,
        alt: img.alt || '',
        title: img.title || '',
        index: mediaIndex++
      });
    });

    if (allMedia.length === 0) return;

    let galleryHTML = `
      <section class="gallery-wrapper">
        <h3 class="gallery-title">${project.gallery && project.gallery.title ? project.gallery.title : t('Gallery', '갤러리')}</h3>
        ${project.gallery && project.gallery.subtitle ? `<p class="gallery-subtitle">${project.gallery.subtitle}</p>` : ''}
        <div class="gallery">
    `;

    // 최대 4개만 표시, 4개 초과시 마지막에 겹쳐진 이미지 표시
    const displayMedia = allMedia.length <= 4 ? allMedia : allMedia.slice(0, 3);
    const remainingCount = allMedia.length > 4 ? allMedia.length - 3 : 0;

    displayMedia.forEach((media) => {
      if (media.type === 'video') {
        galleryHTML += `
          <a href="#media${media.index}" data-title="${media.title}">
            <video ${media.poster ? `poster="${media.poster}"` : ''} muted>
              <source src="${media.src}" type="video/mp4">
            </video>
          </a>
        `;
      } else if (media.type === 'image') {
        galleryHTML += `
          <a href="#media${media.index}" data-title="${media.title}">
            <img src="${media.src}" alt="${media.alt}">
          </a>
        `;
      }
    });

    // 4개 초과시 마지막 이미지에 남은 이미지 수 표시
    if (remainingCount > 0) {
      const stackedMedia = allMedia.slice(3); // 4번째부터 끝까지
      const firstStacked = stackedMedia[0]; // 첫 번째 겹쳐진 이미지
      
      if (firstStacked.type === 'image') {
        galleryHTML += `
          <a href="#media${firstStacked.index}" data-title="${firstStacked.title}" class="gallery-stacked">
            <img src="${firstStacked.src}" alt="${firstStacked.alt}" class="stacked-main-img">
            <div class="stacked-overlay">
              <span class="stacked-count">+${remainingCount}</span>
            </div>
          </a>
        `;
      } else if (firstStacked.type === 'video') {
        galleryHTML += `
          <a href="#media${firstStacked.index}" data-title="${firstStacked.title}" class="gallery-stacked">
            <video ${firstStacked.poster ? `poster="${firstStacked.poster}"` : ''} muted>
              <source src="${firstStacked.src}" type="video/mp4">
            </video>
            <div class="stacked-overlay">
              <span class="stacked-count">+${remainingCount}</span>
            </div>
          </a>
        `;
      }
    }

    galleryHTML += `
        </div>
      </section>
      <hr class="gallery-divider">
    `;

    // Lightbox 생성 (비디오와 이미지 모두)
    allMedia.forEach((media) => {
      const prevIndex = media.index === 1 ? allMedia.length : media.index - 1;
      const nextIndex = media.index === allMedia.length ? 1 : media.index + 1;
      
      if (media.type === 'video') {
        galleryHTML += `
          <div class="lightbox" id="media${media.index}">
            <a href="#close" class="lightbox-background"></a>
            <a href="#media${prevIndex}" class="prev">&#10094;</a>
            <div class="lightbox-content">
              <video controls ${media.poster ? `poster="${media.poster}"` : ''}>
                <source src="${media.src}" type="video/mp4">
              </video>
            </div>
            <a href="#media${nextIndex}" class="next">&#10095;</a>
          </div>
        `;
      } else if (media.type === 'image') {
        galleryHTML += `
          <div class="lightbox" id="media${media.index}">
            <a href="#close" class="lightbox-background"></a>
            <a href="#media${prevIndex}" class="prev">&#10094;</a>
            <div class="lightbox-content">
              <img src="${media.src}" alt="${media.alt}">
            </div>
            <a href="#media${nextIndex}" class="next">&#10095;</a>
          </div>
        `;
      }
    });

    insertAfter.insertAdjacentHTML('afterend', galleryHTML);

    // Nested inside .rounded-section the lightboxes sit in a lower stacking context, so the fixed
    // navbar, Back button and project prev/next arrows drew on top of the gallery. At the body root
    // their own z-index applies and the gallery covers the whole page.
    document.querySelectorAll('.lightbox').forEach(box => document.body.appendChild(box));

    document.querySelectorAll('.lightbox').forEach(box => {
      const content = box.querySelector('.lightbox-content');
      const prevLink = box.querySelector('.prev');
      const nextLink = box.querySelector('.next');
      if (!content) return;
      attachSwipeNav(
        content,
        () => { if (prevLink) window.location.hash = prevLink.getAttribute('href').slice(1); },
        () => { if (nextLink) window.location.hash = nextLink.getAttribute('href').slice(1); }
      );
    });
  }

  // 게임소개 섹션 렌더링 (텍스트, 이미지) - 갤러리 밑, 컨트리뷰션 위
  function renderGameIntro(project) {
    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;

    // 갤러리 divider 찾기 (갤러리 밑에 배치)
    const galleryDivider = roundedSection.querySelector('.gallery-divider');
    const gallerySection = roundedSection.querySelector('.gallery-wrapper');
    const insertAfter = galleryDivider || gallerySection || roundedSection.querySelector('.trailer-section') || roundedSection.querySelector('.experience-section');
    if (!insertAfter) return;

    // 게임소개 제목 (게임이 아니면 '설명')
    const introLabel = project.type === 'game' ? t('Game Overview', '게임 소개') : t('Overview', '설명');
    const hasContent = project.gameIntro || (project.gameIntroMedia && project.gameIntroMedia.length > 0);

    if (!hasContent) return;

    let gameIntroHTML = `<section class="game-intro-section" id="game-intro">`;
    gameIntroHTML += `<h2 class="highlighted-title">${introLabel}</h2>`;

    // 게임 소개 텍스트
    if (project.gameIntro) {
      gameIntroHTML += `
        <div class="game-intro-text">
          ${project.gameIntro}
        </div>
      `;
    }

    // 게임소개 미디어 (이미지, 동영상)
    if (project.gameIntroMedia && project.gameIntroMedia.length > 0) {
      project.gameIntroMedia.forEach(media => {
        if (media.type === 'image') {
          gameIntroHTML += `
            <div class="game-intro-media">
              <img src="${media.src}" alt="${media.alt || ''}" />
              ${media.caption ? `<p>${media.caption}</p>` : ''}
            </div>
          `;
        } else if (media.type === 'video') {
          gameIntroHTML += `
            <div class="game-intro-media">
              <video class="responsive-video" controls ${media.poster ? `poster="${media.poster}"` : ''}>
                <source src="${media.src}" type="video/mp4">
                ${t('Your browser does not support video.', '브라우저가 video 태그를 지원하지 않습니다.')}
              </video>
              ${media.caption ? `<p>${media.caption}</p>` : ''}
            </div>
          `;
        }
      });
    }

    // AI Highlight
    if (project.aiHighlight) {
      gameIntroHTML += `
        <div class="ai-highlight">
          <p>
            💡 <strong>AI 활용</strong><br>
            코드 초안과 반복적인 구현 작업에 AI를 적극적으로 활용하고, 
            이를 수정·통합하여 프로젝트에 적용했습니다.
          </p>
        </div>
      `;
    }

    gameIntroHTML += '</section>';
    insertAfter.insertAdjacentHTML('afterend', gameIntroHTML);
  }

  // Trailers 섹션 렌더링 (하위 호환성 유지)
  function renderTrailers(project) {
    // renderGameIntro에서 처리하므로 여기서는 아무것도 하지 않음
  }

  // Videos 섹션 렌더링 (하위 호환성 유지)
  function renderVideos(project) {
    // renderGameIntro에서 처리하므로 여기서는 아무것도 하지 않음
  }

  // AI Highlight 렌더링 (하위 호환성 유지)
  function renderAIHighlight(project) {
    // renderGameIntro에서 처리하므로 여기서는 아무것도 하지 않음
  }

  // Switching language reloads a project page (see the language toggle in index.js), which saves
  // the scroll position first. Tabbed pages restore it in their tab setup below; stacked and
  // tab-less pages call this instead. Restores once now and once more after images finish
  // loading (they can shift the layout), unless the visitor has scrolled in between.
  function restoreLanguageScroll() {
    const raw = sessionStorage.getItem('portfolio-language-scroll');
    if (raw === null) return;
    sessionStorage.removeItem('portfolio-language-scroll');
    const target = Number(raw);
    if (!Number.isFinite(target)) return;
    requestAnimationFrame(() => window.scrollTo({ top: target, behavior: 'auto' }));
    let userScrolled = false;
    const markUser = () => { userScrolled = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(name => window.addEventListener(name, markUser, { once: true, passive: true }));
    const again = () => { if (!userScrolled) window.scrollTo({ top: target, behavior: 'auto' }); };
    if (document.readyState === 'complete') setTimeout(again, 120);
    else window.addEventListener('load', again, { once: true });
  }

  // Contributions 섹션 렌더링 (탭 방식)
  function renderContributions(project) {
    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;
    const contributionUrl = new URL(window.location.href);
    // 언어 전환 리로드 직후에만 켜지는 "탭 유지" 신호. 프로젝트별로 영구히 남는
    // sticky 기억(portfolio-active-contribution:*)과 분리해야, 다른 트랙으로
    // 새로 들어왔을 때 이전에 봤던 탭이 트랙 추천 탭을 덮어쓰지 않는다.
    const reloadPreserveCategory = contributionUrl.searchParams.get('contributionTab') || localStorage.getItem('portfolio-contribution-tab-once') || sessionStorage.getItem('portfolio-contribution-tab');

    // contributions가 없으면 빈 탭 섹션만 표시
    if (!project.contributions || project.contributions.sections.length === 0) {
      const emptyContributionsHTML = `
        <section class="contributions-tabs-section">
          <h2 class="highlighted-title">Contributions</h2>
          <div class="contributions-tabs">
            <button class="contribution-tab contribution-tab-main active" data-category="main">
              <span class="crown-icon">👑</span>
              <span>${t('Coming soon', '추가 예정')}</span>
            </button>
          </div>
          <div class="contribution-tab-content active" data-category="main">
            <p>${t('More work will be added soon.', '작업 내용을 곧 추가할 예정입니다.')}</p>
          </div>
        </section>
      `;

      roundedSection.insertAdjacentHTML('beforeend', emptyContributionsHTML);
      restoreLanguageScroll();
      return;
    }

    // Long-form case studies can opt out of tabs so every contribution reads
    // as one continuous production story. Optional `focusTabs` draws the same tab bar as tabbed
    // pages, but a tab only reorders the stacked sections (nothing is hidden) — see ChampionVFX.
    if (project.contributions.layout === 'stacked') {
      const renderSection = (section) => {
        let sectionHTML = `<article class="contribution-stack-card">`;

        if (!section.htmlContent) {
          sectionHTML += `<div class="contribution-stack-heading"><span>${section.category || ''}</span><h3>${section.title}</h3></div>`;
          if (section.description) sectionHTML += `<p class="contribution-stack-description">${section.description}</p>`;
        }

        if (section.htmlContent) {
          sectionHTML += section.htmlContent;
        } else if (section.subsections) {
          section.subsections.forEach(subsection => {
            sectionHTML += `<div class="contribution-stack-body"><h4>${subsection.title}</h4>`;
            (subsection.items || []).forEach(item => { sectionHTML += `<p>${item}</p>`; });
            (subsection.images || []).forEach(img => {
              sectionHTML += `<div class="contribution-image"><img src="${img.src}" alt="${img.alt || ''}" title="${img.title || ''}" /></div>`;
            });
            sectionHTML += `</div>`;
          });
        } else if (section.items) {
          sectionHTML += `<ul>${section.items.map(item => `<li>${item}</li>`).join('')}</ul>`;
        }

        return sectionHTML + `</article>`;
      };

      // Optional `intro`: a "Project Overview" card drawn above Contributions (used with
      // hideOverview to replace the default overview), so the tabs lead straight into tab content.
      const intro = project.contributions.intro;
      const introHTML = intro ? `
        <section class="contributions-tabs-section contribution-intro">
          <h2 class="highlighted-title">${intro.title}</h2>
          <article class="contribution-stack-card">${intro.html}</article>
        </section>
      ` : '';
      const stackedHTML = introHTML + `
        <section class="contributions-tabs-section contributions-stacked-section">
          <h2 class="highlighted-title">Contributions</h2>
          ${project.contributions.focusTabs ? `<div class="contributions-tabs contributions-tabs--focus">${project.contributions.focusTabs.map(tab => `<button type="button" class="contribution-tab${tab.active ? ' active' : ''}" data-focus-tab="${tab.id}">${tab.active ? '<span class="crown-icon">👑</span>' : ''}<span>${tab.label}</span></button>`).join('')}</div>` : ''}
          <div class="contributions-stack">
            ${project.contributions.sections.map(renderSection).join('')}
          </div>
        </section>
      `;
      roundedSection.insertAdjacentHTML('beforeend', stackedHTML);
      restoreLanguageScroll();
      return;
    }

    // 첫 번째 섹션을 주요기여로 사용
    const mainSection = project.contributions.sections[0];
    const remainingSections = project.contributions.sections.slice(1);

    // 사용 가능한 카테고리 추출 (첫 번째 섹션 제외)
    const allCategories = ['Planning', 'Technical', 'Technical Art', 'Art', 'Audio', 'Project Lead', 'Producing', '프로듀싱', 'Direction · Production', '디렉팅 · 프로덕션'];
    const categoryLabels = {
      'Planning': t('Design', '기획'),
      'Technical': t('Technical', '기술'),
      'Technical Art': t('Technical Art', '테크니컬 아트'),
      'Art': t('Art', '아트'),
      'Audio': t('Audio', '음악'),
      'Project Lead': t('Production', '프로덕션'),
      'Producing': t('Producing', '프로듀싱'),
      '프로듀싱': t('Producing', '프로듀싱'),
      'Direction · Production': t('Direction + Production', '디렉팅 + 프로덕션'),
      '디렉팅 · 프로덕션': t('Direction + Production', '디렉팅 + 프로덕션')
    };
    const usedCategories = [...new Set(
      remainingSections
        .map(s => s.category)
        .filter(c => c && allCategories.includes(c))
    )];

    // 탭 방식으로 렌더링. 카테고리가 하나뿐이면 탭으로 고를 게 없으니 버튼 바 자체를 생략한다
    // (제목 바로 밑에 알약 하나만 떠 있는 건 UI가 아니라 장식 부스러기로 보인다).
    const hasMultipleTabs = usedCategories.length > 0;
    let contributionsHTML = `
      <section class="contributions-tabs-section">
        <h2 class="highlighted-title">Contributions</h2>
        ${hasMultipleTabs ? '<div class="contributions-tabs">' : ''}
    `;

    // 첫 번째 탭: 주요기여 (첫 번째 섹션) - categoryLabels에 있으면 해당 라벨 사용
    const firstTabLabel = categoryLabels[mainSection.category] || mainSection.title;
    if (hasMultipleTabs) {
      contributionsHTML += `
        <button class="contribution-tab contribution-tab-main active" data-category="main" data-source-category="${mainSection.category || ''}">
          <span class="crown-icon">👑</span>
          <span>${firstTabLabel}</span>
        </button>
      `;
    }

    // 나머지 카테고리 탭들
    if (usedCategories.length > 0) {
      usedCategories.forEach((category) => {
        const categoryLabel = categoryLabels[category] || category;
        contributionsHTML += `
          <button class="contribution-tab" data-category="${category}">
            ${categoryLabel}
          </button>
        `;
      });
    }

    if (hasMultipleTabs) contributionsHTML += `</div>`;

    // 첫 번째 탭(주요기여)에 첫 번째 섹션만 표시
    let mainContentHTML = `
      <div class="contribution-tab-content active" data-category="main">
    `;

    // HTML 콘텐츠가 있으면 제목을 추가하지 않음 (이미 포함되어 있을 수 있음)
    if (!mainSection.htmlContent) {
      mainContentHTML += `<h4>${mainSection.title}</h4>`;
      
      if (mainSection.description) {
        mainContentHTML += `<h5>${mainSection.description}</h5>`;
      }
    }

    // HTML 콘텐츠가 있으면 우선 사용
    if (mainSection.htmlContent) {
      mainContentHTML += mainSection.htmlContent;
    } else if (mainSection.subsections) {
      mainSection.subsections.forEach(subsection => {
        mainContentHTML += `<h5>${subsection.title}</h5>`;
        const items = subsection.items || [];
        const images = subsection.images || [];
        const maxLength = Math.max(items.length, images.length);
        
        for (let i = 0; i < maxLength; i++) {
          // 설명 먼저
          if (i < items.length) {
            mainContentHTML += `<p>${items[i]}</p>`;
          }
          // 그 다음 이미지
          if (i < images.length) {
            const img = images[i];
            mainContentHTML += `<div class="contribution-image"><img src="${img.src}" alt="${img.alt || ''}" title="${img.title || ''}" /></div>`;
          }
        }
      });
    } else if (mainSection.items) {
      mainContentHTML += '<ul>';
      mainSection.items.forEach(item => {
        mainContentHTML += `<li>${item}</li>`;
      });
      mainContentHTML += '</ul>';
    }

    mainContentHTML += `</div>`;
    contributionsHTML += mainContentHTML;

    // 나머지 카테고리별 콘텐츠 생성 (첫 번째 섹션 제외)
    if (usedCategories.length > 0) {
      usedCategories.forEach((category) => {
        const categorySections = remainingSections.filter(
          s => s.category === category
        );

        let contentHTML = `
          <div class="contribution-tab-content" data-category="${category}">
        `;

        categorySections.forEach((section, secIndex) => {
          if (secIndex > 0) {
            contentHTML += '<hr>';
          }

          // HTML 콘텐츠가 있으면 제목을 추가하지 않음 (이미 포함되어 있을 수 있음)
          if (!section.htmlContent) {
            contentHTML += `<h4>${section.title}</h4>`;

            if (section.description) {
              contentHTML += `<h5>${section.description}</h5>`;
            }
          }

          // HTML 콘텐츠가 있으면 우선 사용
          if (section.htmlContent) {
            contentHTML += section.htmlContent;
          } else if (section.subsections) {
            section.subsections.forEach(subsection => {
              contentHTML += `<h5>${subsection.title}</h5>`;
              const items = subsection.items || [];
              const images = subsection.images || [];
              const maxLength = Math.max(items.length, images.length);
              
              for (let i = 0; i < maxLength; i++) {
                // 설명 먼저
                if (i < items.length) {
                  contentHTML += `<p>${items[i]}</p>`;
                }
                // 그 다음 이미지
                if (i < images.length) {
                  const img = images[i];
                  contentHTML += `<div class="contribution-image"><img src="${img.src}" alt="${img.alt || ''}" title="${img.title || ''}" /></div>`;
                }
              }
            });
          } else if (section.items) {
            contentHTML += '<ul>';
            section.items.forEach(item => {
              contentHTML += `<li>${item}</li>`;
            });
            contentHTML += '</ul>';
          }
        });

        contentHTML += `</div>`;
        contributionsHTML += contentHTML;
      });
    }

    contributionsHTML += `</section>`;

    roundedSection.insertAdjacentHTML('beforeend', contributionsHTML);

    // 방문자가 선택한 포트폴리오 트랙에 맞는 기여 탭을 우선 표시한다.
    setTimeout(() => {
      const tabs = roundedSection.querySelectorAll('.contribution-tab');
      const activateTab = (tab) => {
        if (!tab) return;
        const category = tab.dataset.category;
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const contents = roundedSection.querySelectorAll('.contribution-tab-content');
        contents.forEach(c => c.classList.remove('active'));
        const targetContent = roundedSection.querySelector(
          `.contribution-tab-content[data-category="${category}"]`
        );
        if (targetContent) targetContent.classList.add('active');
        localStorage.setItem(`portfolio-active-contribution:${getProjectId()}`, tab.dataset.sourceCategory || category);
      };

      tabs.forEach(tab => {
        tab.addEventListener('click', () => activateTab(tab));
      });

      const track = getPreferredTrack();
      const preference = track === 'product'
        ? ['Project Lead', 'Producing', '프로듀싱', 'Direction · Production', '디렉팅 · 프로덕션', 'Planning']
        : ['Technical', 'Art'];
      const preferredTab = preference
        .map(category => Array.from(tabs).find(tab =>
          tab.dataset.category === category || tab.dataset.sourceCategory === category
        ))
        .find(Boolean);
      const reloadTab = reloadPreserveCategory && Array.from(tabs).find(tab =>
        tab.dataset.category === reloadPreserveCategory || tab.dataset.sourceCategory === reloadPreserveCategory
      );
      const stickyCategory = localStorage.getItem(`portfolio-active-contribution:${getProjectId()}`);
      const stickyTab = stickyCategory && Array.from(tabs).find(tab =>
        tab.dataset.category === stickyCategory || tab.dataset.sourceCategory === stickyCategory
      );
      // 우선순위: 언어전환 직후 탭 유지 > 방문 트랙(프로덕션/기술) 추천 탭 > 이 프로젝트에서 마지막으로 본 탭 > 주요기여 탭
      activateTab(reloadTab || preferredTab || stickyTab || roundedSection.querySelector('.contribution-tab-main'));
      sessionStorage.removeItem('portfolio-contribution-tab');
      localStorage.removeItem('portfolio-contribution-tab-once');
      if (contributionUrl.searchParams.has('contributionTab')) {
        contributionUrl.searchParams.delete('contributionTab');
        history.replaceState(null, '', `${contributionUrl.pathname}${contributionUrl.search}${contributionUrl.hash}`);
      }

      const savedScrollRaw = sessionStorage.getItem('portfolio-language-scroll');
      const savedScroll = savedScrollRaw !== null ? Number(savedScrollRaw) : NaN;
      if (Number.isFinite(savedScroll)) {
        requestAnimationFrame(() => window.scrollTo({ top: savedScroll, behavior: 'auto' }));
        sessionStorage.removeItem('portfolio-language-scroll');
      } else if (window.location.hash && !window.location.hash.startsWith('#media')) {
        // The target panel is rendered dynamically, so the browser's native
        // load-time anchor scroll misses it — scroll to it manually once the
        // right tab is active and the element exists.
        const target = document.getElementById(window.location.hash.slice(1));
        if (target) {
          requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
        }
      }
    }, 100);
  }

  // Recruiters should see concrete work before leadership titles.
  function prioritizeContributions(project) {
    // Tool case studies can lead with a current visual result before the long
    // engineering write-up. This keeps an artist-work sample immediately
    // visible rather than burying it below a technical deep dive.
    if (project && project.prioritizeContributions === false) return;
    const roundedSection = document.querySelector('.rounded-section');
    const contributions = roundedSection && roundedSection.querySelector('.contributions-tabs-section');
    if (roundedSection && contributions) {
      roundedSection.insertBefore(contributions, roundedSection.firstElementChild);
    }
  }

  // Project Details 섹션 렌더링
  function renderProjectDetails(project) {
    if (!project.projectDetails) return;

    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;

    let detailsHTML = `
      <section class="project-details">
        <h2 class="highlighted-title">${t('Project Details', '프로젝트 세부사항')}</h2>
    `;

    if (project.projectDetails.tool) {
      detailsHTML += `<h4>${t('Tools', '사용 툴')}: ${project.projectDetails.tool}</h4>`;
    }

    if (project.projectDetails.problems && project.projectDetails.problems.length > 0) {
      detailsHTML += `<h4>${t('Problems & Solutions', '문제 및 해결')}</h4><ul>`;
      project.projectDetails.problems.forEach(problem => {
        detailsHTML += `<li>${problem}</li>`;
      });
      detailsHTML += '</ul>';
    }

    detailsHTML += '</section>';

    roundedSection.insertAdjacentHTML('beforeend', detailsHTML);
  }

  function labelTooHotMedia(project) {
    if (getProjectId() !== '07_TooHot') return;
    // Only the Art tab's two plain figures (UI card, effect reel); media slots carry their own captions.
    const figures = document.querySelectorAll('.contribution-tab-content figure:not(.media-slot)');
    figures.forEach((figure, index) => {
      let caption = figure.querySelector('figcaption');
      if (!caption) {
        caption = document.createElement('figcaption');
        figure.appendChild(caption);
      }
      caption.className = 'too-hot-caption';
      caption.innerHTML = `<span>VISUAL DEVELOPMENT</span><strong>${index === 0 ? 'UI Design' : 'Effect Preview'}</strong>`;
    });
  }

  function placeThinkThinkLink(project) {
    if (getProjectId() !== '06_StreetTyper') return;
    const link = document.querySelector('.contribution-tab-content a[href*="05_ThinkThink"]');
    const section = link && link.closest('.contribution-tab-content');
    if (!link || !section) return;
    const workflowParagraph = [...section.querySelectorAll('p')].find(p => p.textContent.includes('I designed the UI through'));
    if (workflowParagraph) workflowParagraph.after(link);
  }

  function updateStreetTyperStack() {
    if (getProjectId() !== '06_StreetTyper') return;
    document.querySelectorAll('.contribution-tab-content h3').forEach(heading => {
      if (!['Technical Stack', '기술 스택'].includes(heading.textContent.trim())) return;
      const list = heading.nextElementSibling;
      if (!list || list.tagName !== 'UL') return;
      list.innerHTML = ['C#', 'Unity', 'Spriter Pro', '2D rigging', 'Animation', 'HLSL', 'Clip Studio Paint']
        .map(item => `<li>${item}</li>`).join('');
    });
  }

  function updateTooHotStack() {
    if (getProjectId() !== '07_TooHot') return;
    document.querySelectorAll('.contribution-tab-content h3').forEach(heading => {
      if (!['Technical Stack', '기술 스택'].includes(heading.textContent.trim())) return;
      const list = heading.nextElementSibling;
      if (!list || list.tagName !== 'UL') return;
      list.innerHTML = ['C#', 'Unity', 'HLSL'].map(item => `<li>${item}</li>`).join('');
    });
  }

  // Overview/Features의 핵심 문장을 읽기 흐름에 맞춰 강조한다.
  function emphasizeOverviewCopy() {
    document.querySelectorAll('.main-background-section .right-text, .main-background-section .bottom-text').forEach(section => {
      section.querySelectorAll('li').forEach(item => {
        if (item.querySelector('strong')) return;
        const text = item.textContent.trim();
        const match = text.match(/^([^:：]{2,30})[:：]/);
        const prefix = match ? match[1].trim() : (text.match(/^.{2,18}?(?=\s|·|와 |과 | 기반| 시스템| framework| system|:|$)/i) || [text.slice(0, 14)] )[0].trim();
        if (!prefix) return;
        const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node && node.textContent.indexOf(prefix) < 0) node = walker.nextNode();
        if (!node) return;
        const start = node.textContent.indexOf(prefix);
        const range = document.createRange();
        range.setStart(node, start);
        range.setEnd(node, start + prefix.length);
        const strong = document.createElement('strong');
        range.surroundContents(strong);
      });
      const paragraph = section.querySelector('p');
      if (paragraph && !paragraph.querySelector('strong')) {
        const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
        const node = walker.nextNode();
        if (node && node.nodeType === Node.TEXT_NODE) {
          const match = node.textContent.match(/^\s*(.{18,90}?[.!?])\s+/);
          if (match) {
            const range = document.createRange();
            range.setStart(node, 0);
            range.setEnd(node, match[1].length);
            const strong = document.createElement('strong');
            range.surroundContents(strong);
          }
        }
      }
      const priorityPhrases = ['rhythm Metroidvania psychological horror', 'Unity game-jam boss-action', 'custom shadow shader', 'real-time VFX', 'custom engine', '게임잼 보스 액션', '게임잼 보스액션', '리듬 메트로배니아 사이코 호러', '심해 리듬 어드벤처'];
      priorityPhrases.forEach(phrase => {
        const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node && node.textContent.toLowerCase().indexOf(phrase.toLowerCase()) < 0) node = walker.nextNode();
        if (!node) return;
        const start = node.textContent.toLowerCase().indexOf(phrase.toLowerCase());
        const range = document.createRange();
        range.setStart(node, start);
        range.setEnd(node, start + phrase.length);
        const strong = document.createElement('strong');
        range.surroundContents(strong);
      });
    });
  }

  // 맨 아래 기타 공간 - 제목 없이, 오버뷰/Experience로 옮기기 애매한 부가 설명을 그냥 둔다
  function renderMiscNotes(project) {
    if (!project.gameIntro) return;
    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;
    roundedSection.insertAdjacentHTML('beforeend', `<section class="misc-notes">${project.gameIntro}</section>`);
  }

  // Source 섹션 렌더링
  function renderSource(project) {
    if (!project.source) return;

    const roundedSection = document.querySelector('.rounded-section');
    if (!roundedSection) return;

    const sourceLinks = project.source.links || [{ label: project.source.label, url: project.source.url }];
    const sourceHTML = `
      <section class="source-section">
        <h2>${sourceLinks.length > 1 ? 'Play & Source' : (project.source.label ? 'Link' : 'SOURCE')}</h2>
        <p>${project.source.text}</p>
        <div class="source-actions">
          ${sourceLinks.map(link => `<a href="${link.url}" target="_blank" rel="noopener">${link.label}</a>`).join('')}
        </div>
      </section>
    `;

    roundedSection.insertAdjacentHTML('beforeend', sourceHTML);
  }

  // Gallery 렌더링 (기획 프로젝트용 - renderVideoGallery에서 이미 처리되므로 비활성화)
  function renderGallery(project) {
    // renderVideoGallery에서 이미지와 비디오를 모두 처리하므로 여기서는 아무것도 하지 않음
    // 기획 프로젝트의 경우 renderVideoGallery에서 gallery.images를 포함하여 처리됨
    return;
  }

  // 기술 프로젝트용 렌더링
  function renderTechProject(project) {
    // Intro 섹션
    const introSection = document.querySelector('.intro');
    if (introSection) {
      const titleEl = introSection.querySelector('.section__title--intro');
      const subtitleEl = introSection.querySelector('.section__subtitle--intro');
      const imgEl = introSection.querySelector('.intro__img');

      if (titleEl) {
        titleEl.innerHTML = `Project <strong>${project.title}</strong>`;
      }
      if (subtitleEl) {
        subtitleEl.textContent = project.title;
      }
      if (imgEl && project.thumbnail) {
        imgEl.src = project.thumbnail;
        imgEl.alt = project.title;
      }
    }

    // Overview 섹션
    const portfolioSection = document.querySelector('.portfolio-item-individual');
    if (portfolioSection && project.overview) {
      let contentHTML = `
        <h2>Project Overview</h2>
        <p>${project.overview}</p>
      `;

      if (project.tasks && project.tasks.length > 0) {
        contentHTML += `
          <h2>Tasks Completed</h2>
          <ul>
            ${project.tasks.map(task => `<li>${task}</li>`).join('')}
          </ul>
        `;
      }

      if (project.reflection) {
        contentHTML += `
          <h2>Reflection</h2>
          <p>${project.reflection}</p>
        `;
      }

      portfolioSection.innerHTML = contentHTML;
    }

    // Demo 섹션
    if (project.demo) {
      const demoSection = document.querySelector('.portfolio-item-individual:last-of-type');
      if (demoSection) {
        const startParam = project.demo.start ? `?start=${project.demo.start}` : '';
        demoSection.innerHTML = `
          <h2>Demo</h2>
          <iframe id="demo" src="${project.demo.src}${startParam}" tabindex="-1"></iframe>
        `;
      }
    }
  }

  // 이정표 네비게이션 렌더링
  function renderWaypointNavigation(project) {
    const body = document.body;
    
    // 프로젝트 타입에 따라 라벨 변경
    const introLabel = project && project.type === 'game' ? t('Game Overview', '게임 소개') : t('Overview', '설명');
    
    // 먼저 섹션에 ID를 설정 (클래스 선택자로 찾아서)
    // 타이틀은 renderGameHero에서 이미 설정됨
    const titleSection = document.getElementById('title') || document.querySelector('.video-hero');
    if (titleSection && !titleSection.id) {
      titleSection.id = 'title';
    }
    
    // 익스피리언스
    const experienceSection = document.querySelector('.experience-section');
    if (experienceSection && !experienceSection.id) {
      experienceSection.id = 'experience';
    }

    // 트레일러
    const trailerSection = document.querySelector('.trailer-section');
    if (trailerSection && !trailerSection.id) {
      trailerSection.id = 'trailer';
    }

    // 게임소개
    const gameIntroSection = document.getElementById('game-intro') || document.querySelector('.game-intro-section');
    if (gameIntroSection && !gameIntroSection.id) {
      gameIntroSection.id = 'game-intro';
    }
    
    // 컨트리뷰션
    const contributionsSection = document.querySelector('.contributions-tabs-section');
    if (contributionsSection && !contributionsSection.id) {
      contributionsSection.id = 'contributions';
    }
    
    // 이제 ID로 다시 확인하여 실제로 존재하는 섹션만 표시
    const titleSectionEl = document.getElementById('title');
    const experienceSectionEl = document.getElementById('experience');
    const trailerSectionEl = document.getElementById('trailer');
    const gameIntroSectionEl = document.getElementById('game-intro');
    const contributionsSectionEl = document.getElementById('contributions');
    
    let waypointHTML = '<nav class="waypoint-navigation">';
    
    // 타이틀은 항상 존재
    if (titleSectionEl) {
      waypointHTML += `
        <a href="#title" class="waypoint" data-section="title">
          <span class="waypoint-dot"></span>
          <span class="waypoint-label">${t('Title', '타이틀')}</span>
        </a>
      `;
    }
    
    // 익스피리언스
    if (experienceSectionEl) {
      waypointHTML += `
        <a href="#experience" class="waypoint" data-section="experience">
          <span class="waypoint-dot"></span>
          <span class="waypoint-label">Roles</span>
        </a>
      `;
    }
    
    // 트레일러
    if (trailerSectionEl) {
      waypointHTML += `
        <a href="#trailer" class="waypoint" data-section="trailer">
          <span class="waypoint-dot"></span>
          <span class="waypoint-label">${t('Trailer', '트레일러')}</span>
        </a>
      `;
    }
    
    // 게임소개/설명
    if (gameIntroSectionEl) {
      waypointHTML += `
        <a href="#game-intro" class="waypoint" data-section="game-intro">
          <span class="waypoint-dot"></span>
          <span class="waypoint-label">${introLabel}</span>
        </a>
      `;
    }
    
    // 컨트리뷰션
    if (contributionsSectionEl) {
      waypointHTML += `
        <a href="#contributions" class="waypoint" data-section="contributions">
          <span class="waypoint-dot"></span>
          <span class="waypoint-label">${t('Contributions', '기여')}</span>
        </a>
      `;
    }
    
    // 뒤로가기는 항상 표시
    waypointHTML += `
      <button class="waypoint waypoint-return" onclick="window.history.back()">
        <span class="waypoint-dot waypoint-dot-return"></span>
        <span class="waypoint-label">${t('Back', '뒤로가기')}</span>
      </button>
    </nav>
    `;

    body.insertAdjacentHTML('beforeend', waypointHTML);

    // 스크롤 감지 및 활성화
    const waypoints = document.querySelectorAll('.waypoint');
    
    function updateActiveWaypoint() {
      const scrollPos = window.scrollY + 150; // 화면 상단에서 150px 아래 지점
      
      // 모든 섹션의 위치를 계산하고 정렬
      const sections = [];
      waypoints.forEach(waypoint => {
        const sectionId = waypoint.dataset.section;
        const section = document.getElementById(sectionId);
        
        if (section) {
          // 제목이 있으면 제목 위치를 기준으로, 없으면 섹션 시작 위치
          const titleElement = section.querySelector('h2.highlighted-title');
          let sectionTop;
          
          if (titleElement) {
            const titleRect = titleElement.getBoundingClientRect();
            sectionTop = titleRect.top + window.scrollY;
          } else {
            sectionTop = section.offsetTop;
          }
          
          sections.push({
            waypoint: waypoint,
            sectionId: sectionId,
            top: sectionTop,
            bottom: sectionTop + section.offsetHeight
          });
        }
      });
      
      // 상단부터 정렬
      sections.sort((a, b) => a.top - b.top);
      
      // 현재 스크롤 위치에 해당하는 섹션 찾기 (위에서부터 확인)
      let activeSection = null;
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (scrollPos >= section.top) {
          activeSection = section;
          break;
        }
      }
      
      // 타이틀 섹션은 특별 처리 (맨 위에 있을 때만 활성화)
      const titleSection = sections.find(s => s.sectionId === 'title');
      if (titleSection && scrollPos < titleSection.bottom && scrollPos < (sections[1]?.top || Infinity)) {
        activeSection = titleSection;
      }
      
      // 활성화 상태 업데이트
      sections.forEach(section => {
        if (section === activeSection) {
          section.waypoint.classList.add('active');
        } else {
          section.waypoint.classList.remove('active');
        }
      });
    }

    // 스크롤 이벤트
    window.addEventListener('scroll', updateActiveWaypoint);
    updateActiveWaypoint();

    // 클릭 이벤트 - 부드러운 스크롤
    waypoints.forEach(waypoint => {
      waypoint.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionId = waypoint.dataset.section;
        const section = document.getElementById(sectionId);
        
        if (section) {
          let offsetTop;
          
          // 타이틀은 맨 위로
          if (sectionId === 'title') {
            offsetTop = 0;
          } else if (sectionId === 'trailer') {
            // 트레일러는 제목에 맞춤
            const titleElement = section.querySelector('h2.highlighted-title');
            if (titleElement) {
              const titleRect = titleElement.getBoundingClientRect();
              const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
              offsetTop = titleRect.top + currentScroll - 100;
            } else {
              const rect = section.getBoundingClientRect();
              const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
              offsetTop = rect.top + scrollTop - 100;
            }
          } else if (sectionId === 'contributions') {
            // 컨트리뷰션은 제목에 맞춤
            const titleElement = section.querySelector('h2.highlighted-title');
            if (titleElement) {
              // 제목의 정확한 위치 계산
              const titleRect = titleElement.getBoundingClientRect();
              const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
              offsetTop = titleRect.top + currentScroll - 100; // 제목이 화면 상단에서 100px 아래에 오도록
            } else {
              // 제목을 찾을 수 없으면 섹션 시작 부분
              const rect = section.getBoundingClientRect();
              const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
              offsetTop = rect.top + scrollTop - 100;
            }
          } else if (sectionId === 'experience') {
            // 익스피리언스는 제목에 맞춤
            const titleElement = section.querySelector('h2.highlighted-title');
            if (titleElement) {
              const titleRect = titleElement.getBoundingClientRect();
              const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
              offsetTop = titleRect.top + currentScroll - 100; // 제목이 화면 상단에서 100px 아래에 오도록
            } else {
              const rect = section.getBoundingClientRect();
              const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
              offsetTop = rect.top + scrollTop - 100;
            }
          } else if (sectionId === 'game-intro') {
            // 게임소개는 제목에 맞춤
            const titleElement = section.querySelector('h2.highlighted-title');
            if (titleElement) {
              const titleRect = titleElement.getBoundingClientRect();
              const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
              offsetTop = titleRect.top + currentScroll - 100; // 제목이 화면 상단에서 100px 아래에 오도록
            } else {
              const rect = section.getBoundingClientRect();
              const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
              offsetTop = rect.top + scrollTop - 100;
            }
          } else {
            // 섹션의 실제 위치 계산 (더 정확하게)
            const rect = section.getBoundingClientRect();
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            offsetTop = rect.top + scrollTop - 20; // 작은 여백만
          }
          
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  // 메인 렌더링 함수
  function renderProject() {
    const projectId = getProjectId();
    if (!projectId) {
      console.error('프로젝트 ID를 찾을 수 없습니다.');
      return;
    }

    const project = getProjectData(projectId);
    if (!project) {
      console.error('프로젝트 데이터를 찾을 수 없습니다:', projectId);
      return;
    }

    // 공통 헤더 렌더링
    renderHeader(project);

    // 프로젝트 타입에 따라 렌더링
    if (project.type === 'tech') {
      renderTechProject(project);
    } else {
      // 게임/기획 프로젝트
      renderGameHero(project);
      renderOverview(project);
      renderExperience(project);
      renderTrailer(project);      // 트레일러 (첫 번째만)
      renderVideoGallery(project); // 갤러리 (이미지 + 비디오)
      renderConceptComparison(project);
      renderContributions(project);  // 탭 방식으로 렌더링
      renderProjectDetails(project);
      renderSource(project);
      renderMiscNotes(project);    // 맨 아래, 제목 없는 기타 공간
      labelTooHotMedia(project);
      placeThinkThinkLink(project);
      updateStreetTyperStack();
      updateTooHotStack();
      emphasizeOverviewCopy();
      prioritizeContributions(project);
      placeExperience(project);
      renderWaypointNavigation(project);  // 이정표 네비게이션
      renderTopicNavigation();            // 왼쪽 주제별 바로가기
      setupWaypointLightboxVisibility();
      enableAssetLightbox();        // 아트 탭 등의 에셋 그리드를 클릭하면 크게 보기
      enableCaseCardHeroJump();     // 케이스 카드를 클릭하면 해당 히어로 패널로 스크롤
      enablePskToc();               // Contents 목록: 지금 보이는 섹션을 강조
      enableLazyEmbeds();           // 포스터를 누르면 그때 WebGL iframe을 불러옴
      enableLoopingVideos();        // VFX 캡처: 화면에 보일 때 무한 반복 재생
    }
  }

  // [data-lazy-embed] 포스터를 누르면 그때 iframe을 만든다. 무거운 WebGL 빌드를 페이지 로드 시점에 받지 않기 위함.
  let lazyEmbedsBound = false;
  function enableLazyEmbeds() {
    if (lazyEmbedsBound) return;
    lazyEmbedsBound = true;
    document.addEventListener('click', event => {
      const host = event.target.closest('[data-lazy-embed]');
      if (!host || host.querySelector('iframe')) return;
      const frame = document.createElement('iframe');
      frame.src = host.dataset.src;
      frame.title = host.dataset.title || '';
      frame.allow = 'fullscreen';
      frame.addEventListener('load', () => { try { frame.focus(); } catch (e) {} });
      host.replaceChildren(frame);
    });
  }

  // engineering-case-grid의 카드 중, 같은 페이지 어딘가에 히어로 패널로 확장된 버전이 있는 카드를
  // 클릭하면 그 히어로 섹션을 갤러리(라이트박스)처럼 팝업으로 띄운다 (예: Performance 케이스 → PERFORMANCE DEBUGGING 히어로)
  let heroLightboxEl = null;
  function openHeroLightbox(target) {
    if (!heroLightboxEl) {
      heroLightboxEl = document.createElement('div');
      heroLightboxEl.className = 'hero-lightbox';
      heroLightboxEl.innerHTML = `
        <div class="hero-lightbox-backdrop"></div>
        <div class="hero-lightbox-panel">
          <button type="button" class="hero-lightbox-close" aria-label="Close">&times;</button>
          <div class="hero-lightbox-body"></div>
        </div>
      `;
      document.body.appendChild(heroLightboxEl);
      heroLightboxEl.querySelector('.hero-lightbox-backdrop').addEventListener('click', closeHeroLightbox);
      heroLightboxEl.querySelector('.hero-lightbox-close').addEventListener('click', closeHeroLightbox);
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && heroLightboxEl.classList.contains('open')) closeHeroLightbox();
      });
    }
    const clone = target.cloneNode(true);
    clone.removeAttribute('id'); // 원본 id를 가지고 있으면 "다른 트랙에서 숨김" CSS 규칙이 복제본에도 걸려 안 보이게 됨
    const body = heroLightboxEl.querySelector('.hero-lightbox-body');
    body.innerHTML = '';
    body.appendChild(clone);
    heroLightboxEl.classList.add('open');
    document.body.classList.add('hero-lightbox-open');
  }
  function closeHeroLightbox() {
    if (!heroLightboxEl) return;
    heroLightboxEl.classList.remove('open');
    document.body.classList.remove('hero-lightbox-open');
  }
  // 무음 반복 영상은 화면에 보일 때만 재생한다. 탭이 숨겨져 있다가 열릴 때도 다시 재생되게 하려고
  // autoplay 속성에만 맡기지 않고 IntersectionObserver로 직접 play/pause 한다.
  function enableLoopingVideos() {
    const videos = document.querySelectorAll('.psk-vfx-video video');
    if (!videos.length) return;
    const play = video => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
    videos.forEach(video => {
      // innerHTML로 들어온 muted 속성이 muted 프로퍼티에 반영되지 않는 브라우저가 있어 직접 지정한다
      // (무음이어야만 자동재생이 허용됨).
      video.muted = true;
      // 로딩이 늦어 화면에 보인 뒤에야 재생 가능해지는 경우도 잡는다.
      video.addEventListener('canplay', () => { if (video.dataset.visible !== '0') play(video); });
      // 스트리밍 로드가 실패하면 파일 전체를 받아 blob으로 한 번 다시 시도한다(서버의 MIME/Range 설정 문제 우회).
      // 그래도 안 되면 검은 상자만 남지 않게 원인(오류 코드, HTTP 상태, Content-Type)과 새 탭 링크를 보여준다.
      let retried = false;
      let diag = '';
      video.addEventListener('error', async () => {
        const link = video.parentElement.querySelector('.psk-vfx-fallback');
        if (!retried) {
          const src = video.currentSrc || video.src;
          diag = 'code ' + (video.error ? video.error.code : '?');
          try {
            const res = await fetch(src);
            diag += ' · HTTP ' + res.status + ' · ' + (res.headers.get('content-type') || 'no content-type');
            if (res.ok) {
              retried = true;
              const blob = await res.blob();
              video.src = URL.createObjectURL(new Blob([blob], { type: 'video/mp4' }));
              play(video);
              return;
            }
          } catch (e) {
            diag += ' · fetch failed: ' + e.message;
          }
        } else {
          diag += ' · blob retry failed';
        }
        if (link) {
          link.hidden = false;
          const note = link.querySelector('.psk-vfx-diag');
          if (note) note.textContent = diag;
        }
      });
    });
    if (!('IntersectionObserver' in window)) { videos.forEach(play); return; }
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.dataset.visible = entry.isIntersecting ? '1' : '0';
      if (entry.isIntersecting) play(entry.target); else entry.target.pause();
    }), { threshold: 0.25 });
    videos.forEach(video => io.observe(video));
  }

  // Contents list (Poseidon Skate): highlight the section that is currently in view.
  function enablePskToc() {
    document.querySelectorAll('.psk-toc').forEach(nav => {
      if (nav.dataset.spyBound) return;
      nav.dataset.spyBound = 'true';
      const links = Array.from(nav.querySelectorAll('a[data-psk-toc]'));
      const items = links.map(link => ({ link, target: document.getElementById(link.dataset.pskToc) })).filter(item => item.target);
      if (!items.length) return;
      const setActive = link => links.forEach(l => {
        const on = l === link;
        l.classList.toggle('is-active', on);
        if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
      });
      let queued = false;
      const update = () => {
        queued = false;
        if (!nav.offsetParent) return; // this tab is hidden
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        const line = window.innerHeight * 0.35;
        let current = items[0];
        items.forEach(item => { if (item.target.getBoundingClientRect().top <= line) current = item; });
        setActive((atBottom ? items[items.length - 1] : current).link);
      };
      window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
      links.forEach(link => link.addEventListener('click', () => setActive(link)));
      update();
    });
  }

  function enableCaseCardHeroJump() {
    const heroTargets = {
      'Performance': 'boss-performance-debugging',
      '성능': 'boss-performance-debugging'
    };
    document.querySelectorAll('.engineering-case-grid > article').forEach(article => {
      const labelEl = article.querySelector('.case-label');
      const label = labelEl && labelEl.textContent.trim();
      const targetId = label && heroTargets[label];
      const target = targetId && document.getElementById(targetId);
      if (!target || article === target) return;
      article.classList.add('case-card-jumpable');
      article.setAttribute('role', 'button');
      article.setAttribute('tabindex', '0');
      const lang = (sessionStorage.getItem('portfolio-language-session') || localStorage.getItem('portfolio-language')) || 'en';
      const badge = document.createElement('span');
      badge.className = 'case-card-expand-badge';
      badge.textContent = lang === 'ko' ? '전체 스토리 보기 ↗' : 'View full story ↗';
      article.appendChild(badge);
      const open = () => openHeroLightbox(target);
      article.addEventListener('click', open);
      article.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  }

  // 왼쪽 주제별 바로가기: 페이지의 큰 구역(개요·트레일러·기여)과, 기여 안의 주제 제목(h2)을
  // 왼쪽 여백에 띄우고 지금 읽는 주제를 표시한다. 주제 이름은 섹션의 짧은 머리말(.jam-kicker)이
  // 있으면 그것, 없으면 제목 글자를 쓴다. 탭이 있는 페이지는 탭을 바꾸면 그 탭의 주제로 다시 만든다.
  // 여백이 좁은 화면에서는 CSS로 숨긴다(본문을 가리지 않게).
  function renderTopicNavigation() {
    const visible = el => el && el.offsetParent !== null;
    const slug = (text, i) => 'topic-' + (text.toLowerCase().replace(/[^a-z0-9\uac00-\ud7a3]+/g, '-').replace(/^-|-$/g, '') || i);

    function collect() {
      const items = [];
      const top = [
        [document.querySelector('.experience-section'), t('Roles', '역할')],
        [document.getElementById('game-intro'), t('Overview', '소개')],
        [document.getElementById('trailer'), t('Trailer', '트레일러')],
        [document.querySelector('.gallery-wrapper'), t('Gallery', '갤러리')]
      ];
      top.forEach(([el, label]) => { if (visible(el)) items.push({ el, label, sub: false }); });

      document.querySelectorAll('.contributions-tabs-section').forEach(section => {
        if (!visible(section)) return;
        const title = section.querySelector(':scope > h2.highlighted-title');
        if (title) items.push({ el: section, label: title.textContent.trim(), sub: false });
        if (section.classList.contains('contribution-intro')) return; // 개요 카드는 위 항목 하나로 충분
        section.querySelectorAll('h2:not(.highlighted-title)').forEach((h, i) => {
          if (!visible(h)) return;
          const kicker = h.closest('.jam-case')?.querySelector(':scope > .jam-kicker');
          const label = (kicker ? kicker.textContent : h.textContent).trim();
          const target = h.closest('.jam-case') || h;
          if (!target.id) target.id = slug(label, i);
          items.push({ el: target, label, sub: true });
        });
      });
      return items.sort((x, y) => (x.el.compareDocumentPosition(y.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    }

    let items = [];
    let nav = null;
    function build() {
      nav?.remove();
      items = collect();
      if (items.filter(it => it.sub).length < 2) { nav = null; return; } // 주제가 거의 없으면 띄우지 않는다
      nav = document.createElement('nav');
      nav.className = 'topic-nav';
      nav.setAttribute('aria-label', t('On this page', '이 페이지'));
      nav.innerHTML = items.map((it, i) => {
        const id = it.el.id || (it.el.id = 'topic-top-' + i);
        return `<a href="#${id}" class="topic-nav__item${it.sub ? ' topic-nav__item--sub' : ''}">${it.label}</a>`;
      }).join('');
      nav.addEventListener('click', e => {
        const link = e.target.closest('a');
        if (!link) return;
        e.preventDefault();
        document.getElementById(link.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      document.body.appendChild(nav);
      update();
    }

    function update() {
      if (!nav) return;
      const line = window.scrollY + window.innerHeight * 0.3;
      let active = -1;
      items.forEach((it, i) => { if (it.el.getBoundingClientRect().top + window.scrollY <= line) active = i; });
      nav.querySelectorAll('.topic-nav__item').forEach((a, i) => a.classList.toggle('active', i === active));
      // 맨 위 배너가 화면에 크게 보이는 동안은 숨긴다(좁은 화면에서 배너와 겹치지 않게).
      const hero = document.getElementById('title') || document.querySelector('.video-hero');
      nav.classList.toggle('topic-nav--away', !!hero && hero.getBoundingClientRect().bottom > window.innerHeight * 0.35);
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    document.addEventListener('click', e => {
      if (e.target.closest('.contribution-tab')) setTimeout(build, 60); // 탭 내용이 바뀐 뒤 다시 만든다
    });
    build();
    // 이미지가 늦게 로드되며 위치가 바뀌므로 한 번 더 맞춘다.
    window.addEventListener('load', update);
  }

  function setupWaypointLightboxVisibility() {
    // Lightbox가 열릴 때 이정표 숨기기
    function updateWaypointVisibility() {
      const waypointNav = document.querySelector('.waypoint-navigation');
      if (!waypointNav) return;
      
      // hash가 media로 시작하면 lightbox가 열린 것
      if (window.location.hash && window.location.hash.startsWith('#media')) {
        waypointNav.style.opacity = '0';
        waypointNav.style.visibility = 'hidden';
        waypointNav.style.pointerEvents = 'none';
      } else {
        waypointNav.style.opacity = '1';
        waypointNav.style.visibility = 'visible';
        waypointNav.style.pointerEvents = 'auto';
      }
    }

    // hashchange 이벤트 감지
    window.addEventListener('hashchange', updateWaypointVisibility);
    
    // 초기 상태 확인
    updateWaypointVisibility();
  }

  // 컨트리뷰션 탭 안의 에셋 그리드(스프라이트 시트, 카드 아트 등) 이미지를
  // 클릭하면 갤러리처럼 크게 볼 수 있게 하는 라이트박스.
  let assetLightboxEl = null;
  let assetLightboxFigures = [];
  let assetLightboxIndex = 0;

  function renderAssetLightbox() {
    const el = document.createElement('div');
    el.className = 'asset-lightbox';
    el.innerHTML = `
      <div class="asset-lightbox-backdrop"></div>
      <button type="button" class="asset-lightbox-close" aria-label="Close">&times;</button>
      <button type="button" class="asset-lightbox-prev" aria-label="Previous">&#10094;</button>
      <div class="asset-lightbox-content">
        <img src="" alt="">
        <p class="asset-lightbox-caption"></p>
      </div>
      <button type="button" class="asset-lightbox-next" aria-label="Next">&#10095;</button>
    `;
    document.body.appendChild(el);
    el.querySelector('.asset-lightbox-backdrop').addEventListener('click', closeAssetLightbox);
    el.querySelector('.asset-lightbox-close').addEventListener('click', closeAssetLightbox);
    el.querySelector('.asset-lightbox-prev').addEventListener('click', () => stepAssetLightbox(-1));
    el.querySelector('.asset-lightbox-next').addEventListener('click', () => stepAssetLightbox(1));
    attachSwipeNav(el.querySelector('.asset-lightbox-content'), () => stepAssetLightbox(-1), () => stepAssetLightbox(1));
    document.addEventListener('keydown', (e) => {
      if (!el.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeAssetLightbox();
      if (e.key === 'ArrowLeft') stepAssetLightbox(-1);
      if (e.key === 'ArrowRight') stepAssetLightbox(1);
    });
    return el;
  }

  function renderAssetLightboxFrame() {
    const figure = assetLightboxFigures[assetLightboxIndex];
    const img = figure.querySelector('img');
    const caption = figure.querySelector('figcaption');
    const lightboxImg = assetLightboxEl.querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || '';
    assetLightboxEl.querySelector('.asset-lightbox-caption').textContent = caption ? caption.textContent : '';
    const multi = assetLightboxFigures.length > 1;
    assetLightboxEl.querySelector('.asset-lightbox-prev').style.display = multi ? '' : 'none';
    assetLightboxEl.querySelector('.asset-lightbox-next').style.display = multi ? '' : 'none';
  }

  function stepAssetLightbox(delta) {
    assetLightboxIndex = (assetLightboxIndex + delta + assetLightboxFigures.length) % assetLightboxFigures.length;
    renderAssetLightboxFrame();
  }

  function openAssetLightbox(figures, startIndex) {
    if (!assetLightboxEl) assetLightboxEl = renderAssetLightbox();
    assetLightboxFigures = figures;
    assetLightboxIndex = startIndex;
    renderAssetLightboxFrame();
    assetLightboxEl.classList.add('is-open');
    document.body.classList.add('asset-lightbox-open');
  }

  function closeAssetLightbox() {
    if (!assetLightboxEl) return;
    assetLightboxEl.classList.remove('is-open');
    document.body.classList.remove('asset-lightbox-open');
  }

  function enableAssetLightbox() {
    // Media-slot grids are used by case studies such as Ruin Forge. Include them here so their
    // renders, parameter panels, and node graphs behave like the template's other gallery assets.
    document.querySelectorAll('.asset-showcase-grid, .asset-portrait-grid, .asset-frame-strips, .psk-figs, .media-slot-grid').forEach(grid => {
      if (grid.dataset.lightboxBound) return;
      grid.dataset.lightboxBound = 'true';
      const figures = Array.from(grid.querySelectorAll('figure'));
      figures.forEach((figure, index) => {
        if (!figure.querySelector('img')) return;
        figure.classList.add('is-clickable');
        figure.addEventListener('click', () => openAssetLightbox(figures, index));
      });
    });
  }

  // DOM 로드 완료 시 렌더링
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderProject);
  } else {
    renderProject();
  }
})();
