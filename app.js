(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const form = $('#copy-form');
  const productInput = $('#product-type');
  const descriptionInput = $('#product-description');
  const audienceInput = $('#audience');
  const resultSection = $('#results');
  const resultList = $('#result-list');
  const resultTabs = $('#result-tabs');
  const scarcityWarning = $('#scarcity-warning');
  const fileInput = $('#media-file');
  const dropzone = $('#dropzone');
  const mediaResult = $('#media-result');
  const toast = $('#toast');
  let generated = { titles: [], urgency: [], descriptions: [] };
  let activeTab = 'titles';
  let mediaUrl = null;
  let toastTimer = null;

  const titleTemplates = [
    'ما الذي تبحث عنه في {p}؟ تعرّف على التفاصيل',
    '{p}: خيار عملي لاحتياجاتك اليومية',
    'اكتشف {p} الذي يلائم أسلوبك',
    'اجعل {p} جزءًا من روتينك',
    'دليلك لاختيار {p} المناسب',
    'عندما تبحث عن {p} يناسب احتياجك',
    'اختر {p} بناءً على ما تحتاجه',
    'تفاصيل {p} التي تستحق أن تعرفها',
    'ابدأ بخيار {p} الأقرب لاحتياجك',
    'هل يناسبك {p}؟ اكتشف التفاصيل',
    'تسوّق {p} واجعل اختيارك مدروسًا',
    'رحلة اختيار {p} تبدأ من احتياجك',
    'لمسة جديدة تبدأ مع {p}',
    'استكشف {p} وتعرّف على تفاصيله',
    'خطوة أولى نحو {p} الأنسب لك',
    'اختيار {p} أسهل عندما تعرف ما تحتاج',
    'كل تفصيلة تهمّ عند اختيار {p}',
    'من احتياجك إلى اختيار {p}',
    'قارن التفاصيل واختر {p} الأنسب',
    '{p} يبدأ من احتياجاتك — اكتشفه الآن'
  ];
  const urgencyPhrases = [
    'لفترة محدودة', 'الكمية محدودة', 'العرض ينتهي قريبًا', 'لا تفوّت الفرصة',
    'قبل نفاد المخزون', 'اطلبه قبل النفاد', 'سارع قبل الانتهاء', 'فرصة محدودة الآن',
    'العرض لفترة محدودة', 'احجزه قبل نفاده', 'مخزون محدود', 'قد ينفد قريبًا',
    'آخر فرصة للطلب', 'لا تنتظر طويلًا', 'بادر قبل النفاد', 'الفرصة لا تتكرر',
    'اطلب الآن', 'متاح لفترة محدودة', 'ينتهي العرض قريبًا', 'تسوّق قبل الانتهاء'
  ];
  const descriptionOpeners = [
    'تعرّف على {p}، المصمم لمن يبحث عن خيار يلائم احتياجه.',
    'إذا كنت تبحث عن {p}، ابدأ بمراجعة التفاصيل التالية.',
    'اختيار {p} يبدأ بفهم ما يقدمه ومدى ملاءمته لك.',
    'اكتشف {p} وتعرّف على المعلومات التي تساعدك في الاختيار.',
    'قد يكون {p} مناسبًا لك إذا وافقت تفاصيله احتياجك.',
    'امنح نفسك وقتًا لاكتشاف {p} ومقارنة مواصفاته.',
    'تصفّح تفاصيل {p}، ثم قرّر إن كان الخيار الأنسب.',
    'لكل من يبحث عن {p}: إليك وصفه ومزاياه المذكورة.',
    'تعرّف إلى {p} بطريقة واضحة تساعدك على تقييمه.',
    'اجعل قرار اختيار {p} مبنيًا على المعلومات المهمة لك.',
    'ما الذي يجعل {p} مناسبًا لاحتياجك؟ ابدأ بالتفاصيل.',
    'اطّلع على {p}، وقارن ما يقدمه بما تبحث عنه.',
    'اختيار واعٍ يبدأ من معرفة تفاصيل {p} كما هي.',
    'هل يلائم {p} احتياجك؟ اقرأ الوصف وتعرّف على مواصفاته.',
    'خيارك القادم يبدأ من تفاصيل واضحة عن {p}.',
    'نقدّم لك {p} مع وصف يساعدك على اتخاذ قرار مدروس.',
    'استكشف {p} وتعرّف على الجوانب التي تهمك قبل الطلب.',
    'قبل اختيار {p}، اكتشف مواصفاته ومزاياه المذكورة.',
    'فكّر فيما تحتاجه، ثم اكتشف إن كان {p} يلائمك.',
    'نظرة أقرب إلى {p} تساعدك في تحديد الخيار المناسب.'
  ];
  const descriptionClosers = [
    'راجع المواصفات واختر ما يناسبك.', 'اطلبه إذا وافق احتياجك.',
    'اكتشف التفاصيل قبل إتمام طلبك.', 'تسوّق الآن بعد مراجعة المعلومات.',
    'قارن الخيارات واتخذ قرارك براحة.', 'اسأل عن أي تفصيل تحتاج إلى توضيحه.',
    'اختر بثقة بعد التأكد من المواصفات.', 'تعرّف على التفاصيل الكاملة قبل الشراء.',
    'اطلبه عندما تكون مستعدًا.', 'اجعل احتياجك أساس قرارك.',
    'تأكد من ملاءمته لك قبل الطلب.', 'استكشفه أكثر واتخذ قرارك.',
    'ابدأ بالاطلاع على المواصفات.', 'التفاصيل الدقيقة تساعدك على الاختيار.',
    'اقرأ المعلومات واختر ما يلائمك.', 'اطلبه بعد مراجعة ما يقدمه.',
    'اكتشف المنتج واختر الأنسب لك.', 'ابدأ تجربة التسوق بخطوة مدروسة.',
    'اتخذ قرارك على أساس احتياجك.', 'تسوّق بخطوات واضحة ومدروسة.'
  ];
  const hooks = ['اكتشف', 'اختر', 'تعرّف', 'استكشف', 'قارن', 'اطلب', 'جرّب', 'تسوّق', 'ابدأ', 'راجع', 'اقرأ', 'شاهد'];
  const urgencyWords = ['محدود', 'ينتهي', 'نفاد', 'الفرصة', 'سارع', 'الآن', 'قريبًا', 'قبل', 'لا تفوّت', 'احجز', 'بادر'];
  const benefitWords = ['راحة', 'سهولة', 'عملي', 'جودة', 'خفيف', 'سريع', 'آمن', 'مناسب', 'تصميم', 'توفير', 'مريح', 'متين', 'يومي', 'بسيط', 'مزايا'];

  function capWords(text, max) {
    const words = text.trim().split(/\s+/u);
    if (words.length <= max) return text.trim();
    return words.slice(0, max).join(' ');
  }

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

  function scoreText(text, kind, index, product, sourceDescription) {
    const normalized = text.toLocaleLowerCase('ar');
    const tokens = normalized.split(/[\s،؛.!؟:]+/u).filter(Boolean);
    let score = kind === 'urgency' ? 49 : 47;
    if (normalized.includes(product.toLocaleLowerCase('ar'))) score += kind === 'descriptions' ? 14 : 12;
    if (hooks.some(word => normalized.includes(word))) score += 9;
    if (benefitWords.some(word => normalized.includes(word))) score += 7;
    if (kind === 'urgency') {
      if (urgencyWords.some(word => normalized.includes(word))) score += 13;
      if (tokens.length > 0 && tokens.length <= 3) score += 11;
      else score -= 9;
    } else {
      if (tokens.length >= 5 && tokens.length <= 17) score += 8;
      if (/[؟!]/u.test(text)) score += 4;
      if (kind === 'descriptions' && sourceDescription && text.includes(capWords(sourceDescription, 9))) score += 7;
    }
    score += (index * 7 % 7) - 2;
    return clamp(score, 35, 94);
  }

  function buildCopy(product, description, audience, tone) {
    const audienceText = audience ? `، خيار يستحق أن يطّلع عليه ${audience}` : '';
    const titles = titleTemplates.map((template, index) => {
      let text = template.replaceAll('{p}', product);
      if (audience && [2, 7, 12, 17].includes(index)) text += audienceText;
      if (index === 0 && tone === 'حيوية ومشجّعة') text = `هل أنت مستعد لاكتشاف ${product}؟ تعرّف على التفاصيل`;
      return { text, score: scoreText(text, 'titles', index, product, description) };
    });
    const urgency = urgencyPhrases.map((phrase, index) => ({
      text: capWords(phrase, 3), score: scoreText(capWords(phrase, 3), 'urgency', index, product, description)
    }));
    const shortDescription = description.trim().replace(/\s+/gu, ' ');
    const descriptions = descriptionOpeners.map((opener, index) => {
      const detail = ` «${capWords(shortDescription, 16)}»`;
      const close = descriptionClosers[(index * 7) % descriptionClosers.length];
      let text = `${opener.replaceAll('{p}', product)}${detail} ${close}`;
      if (audience && [3, 8, 13, 18].includes(index)) text = `${text} يناسب من يبحث عن ${audience}.`;
      if (tone === 'راقية ومختصرة') text = text.replace('طريقة واضحة', 'صياغة موجزة');
      return { text, score: scoreText(text, 'descriptions', index, product, description) };
    });
    return { titles, urgency, descriptions };
  }

  function scoreClass(score) {
    if (score >= 75) return 'high';
    if (score >= 55) return 'mid';
    return 'low';
  }

  function renderResults(tab) {
    activeTab = tab;
    const items = generated[tab] || [];
    resultList.replaceChildren();
    const fragment = document.createDocumentFragment();
    items.forEach((item, index) => {
      const state = scoreClass(item.score);
      const card = document.createElement('article');
      card.className = 'result-card';
      const meta = document.createElement('div');
      meta.className = 'card-meta';
      const number = document.createElement('span');
      number.className = 'card-index';
      number.textContent = `#${String(index + 1).padStart(2, '0')}`;
      const score = document.createElement('span');
      score.className = `card-score score-${state}`;
      score.setAttribute('aria-label', `تقييم إقناع تقديري ${item.score} من 100`);
      score.innerHTML = `<strong>إقناع</strong> ${item.score}<span>/100</span>`;
      meta.append(number, score);
      const text = document.createElement('p');
      text.className = 'result-text';
      text.textContent = item.text;
      const footer = document.createElement('div');
      footer.className = 'card-footer';
      const track = document.createElement('div');
      track.className = 'score-track';
      track.setAttribute('aria-label', `التقييم ${item.score}%`);
      const fill = document.createElement('span');
      fill.className = state === 'high' ? '' : `fill-${state}`;
      fill.style.width = `${item.score}%`;
      track.append(fill);
      const copy = document.createElement('button');
      copy.className = 'copy-one';
      copy.type = 'button';
      copy.textContent = 'نسخ النص';
      copy.setAttribute('aria-label', `نسخ الاقتراح رقم ${index + 1}`);
      copy.addEventListener('click', () => copyText(item.text, 'تم نسخ الصياغة'));
      footer.append(track, copy);
      card.append(meta, text, footer);
      fragment.append(card);
    });
    resultList.append(fragment);
    scarcityWarning.hidden = tab !== 'urgency';
    resultTabs.querySelectorAll('[data-tab]').forEach(button => {
      const selected = button.dataset.tab === tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
  }

  function toastMessage(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2200);
  }

  async function copyText(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      toastMessage(message);
    } catch (_) {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.append(helper);
      helper.select();
      const ok = document.execCommand('copy');
      helper.remove();
      toastMessage(ok ? message : 'تعذّر النسخ؛ حاول تحديد النص يدويًا');
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const error = $('#form-error');
    const product = productInput.value.trim();
    const description = descriptionInput.value.trim();
    if (!product || !description) {
      error.textContent = 'أدخل نوع المنتج ووصفه أولًا.';
      error.hidden = false;
      return;
    }
    if (!$('#truth-check').checked) {
      error.textContent = 'يرجى تأكيد مراجعة ادعاءات المنتج وعبارات الندرة قبل نشرها.';
      error.hidden = false;
      $('#truth-check').focus();
      return;
    }
    error.hidden = true;
    const button = $('#generate-button');
    button.disabled = true;
    const label = button.querySelector('span:nth-child(2)');
    const originalLabel = label.textContent;
    label.textContent = 'نرتّب أفكار منتجك…';
    requestAnimationFrame(() => {
      generated = buildCopy(product, description, audienceInput.value.trim(), $('#tone').value);
      resultSection.hidden = false;
      renderResults('titles');
      button.disabled = false;
      label.textContent = originalLabel;
      $('#results-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
      toastMessage('اكتملت ٦٠ صياغة — راجعها قبل النشر');
    });
  });

  resultTabs.addEventListener('click', event => {
    const button = event.target.closest('[data-tab]');
    if (button) renderResults(button.dataset.tab);
  });

  $('#copy-all').addEventListener('click', () => {
    const labels = { titles: 'العناوين الإعلانية', urgency: 'عبارات الندرة', descriptions: 'أوصاف المنتج' };
    const text = `${labels[activeTab]}\n\n${(generated[activeTab] || []).map((item, index) => `${index + 1}. ${item.text} (${item.score}/100)`).join('\n')}`;
    copyText(text, 'تم نسخ قائمة الاقتراحات');
  });

  productInput.addEventListener('input', () => { $('#type-count').textContent = `${productInput.value.length} / 90`; });
  descriptionInput.addEventListener('input', () => { $('#description-count').textContent = `${descriptionInput.value.length} / 700`; });

  function imageMetrics(canvas) {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let sum = 0, squares = 0, saturationSum = 0, count = 0;
    for (let i = 0; i < data.length; i += 16) {
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const lum = .2126 * r + .7152 * g + .0722 * b;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      sum += lum;
      squares += lum * lum;
      saturationSum += max === 0 ? 0 : (max - min) / max;
      count++;
    }
    const brightness = sum / count;
    return { brightness, contrast: Math.sqrt(Math.max(0, squares / count - brightness * brightness)), saturation: saturationSum / count };
  }

  function sizeCanvas(width, height) {
    const scale = Math.min(1, 320 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    return canvas;
  }

  function drawFrame(video, time) {
    return new Promise(resolve => {
      const finish = () => {
        try {
          const canvas = sizeCanvas(video.videoWidth, video.videoHeight);
          canvas.getContext('2d', { willReadFrequently: true }).drawImage(video, 0, 0, canvas.width, canvas.height);
          resolve(imageMetrics(canvas));
        } catch (_) { resolve(null); }
      };
      if (!Number.isFinite(video.duration) || video.duration < 1 || Math.abs(video.currentTime - time) < .1) { finish(); return; }
      const timer = setTimeout(finish, 2500);
      video.addEventListener('seeked', () => { clearTimeout(timer); finish(); }, { once: true });
      try { video.currentTime = time; } catch (_) { clearTimeout(timer); finish(); }
    });
  }

  async function analyzeImage(file) {
    let bitmap;
    if ('createImageBitmap' in window) bitmap = await createImageBitmap(file);
    else {
      const image = new Image();
      image.src = mediaUrl;
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; });
      bitmap = image;
    }
    const width = bitmap.width || bitmap.naturalWidth;
    const height = bitmap.height || bitmap.naturalHeight;
    const canvas = sizeCanvas(width, height);
    canvas.getContext('2d', { willReadFrequently: true }).drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (bitmap.close) bitmap.close();
    return { metrics: imageMetrics(canvas), width, height, duration: null };
  }

  async function analyzeVideo(file) {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = mediaUrl;
    await new Promise((resolve, reject) => {
      video.addEventListener('loadedmetadata', resolve, { once: true });
      video.addEventListener('error', () => reject(new Error('تعذّر قراءة الفيديو في هذا المتصفح.')), { once: true });
      video.load();
    });
    const width = video.videoWidth, height = video.videoHeight, duration = video.duration;
    const times = Number.isFinite(duration) && duration > 3 ? [duration * .18, duration * .5, duration * .82] : [0];
    const frames = [];
    for (const time of times) {
      const metric = await drawFrame(video, time);
      if (metric) frames.push(metric);
    }
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (!frames.length) throw new Error('تعذّر قراءة إطارات الفيديو؛ جرّب ملف MP4 آخر.');
    const average = key => frames.reduce((sum, frame) => sum + frame[key], 0) / frames.length;
    return { metrics: { brightness: average('brightness'), contrast: average('contrast'), saturation: average('saturation') }, width, height, duration };
  }

  function mediaScore(data, isVideo) {
    const m = data.metrics;
    let score = 55;
    if (m.brightness >= .29 && m.brightness <= .78) score += 12;
    else if (m.brightness < .17 || m.brightness > .9) score -= 9;
    else score += 4;
    if (m.contrast >= .1 && m.contrast <= .34) score += 12;
    else if (m.contrast < .055) score -= 7;
    else score += 4;
    if (m.saturation >= .12 && m.saturation <= .68) score += 8;
    else if (m.saturation > .86) score -= 4;
    if (Math.max(data.width, data.height) >= 900) score += 8;
    else if (Math.max(data.width, data.height) < 480) score -= 8;
    if (isVideo && data.duration >= 6 && data.duration <= 35) score += 5;
    if (isVideo && (data.duration < 3 || data.duration > 90)) score -= 4;
    return clamp(Math.round(score), 28, 91);
  }

  function mediaInsights(data, isVideo) {
    const m = data.metrics;
    const tips = [];
    tips.push(m.brightness < .29 ? 'قد تحتاج الإضاءة إلى تعزيز' : m.brightness > .78 ? 'تحقق من المناطق شديدة السطوع' : 'الإضاءة ضمن النطاق المتوازن');
    tips.push(m.contrast < .1 ? 'أبرز الفرق بين العنصر والخلفية' : 'يوجد تباين بصري واضح');
    tips.push(m.saturation < .12 ? 'اختبر ألوانًا أكثر وضوحًا' : m.saturation > .78 ? 'خفّف تشبّع الألوان عند الحاجة' : 'تشبع الألوان معتدل');
    const maxDimension = Math.max(data.width, data.height);
    tips.push(maxDimension < 700 ? 'ارفع دقة الملف قبل النشر' : 'الدقة مناسبة للمعاينة');
    if (isVideo) tips.push(data.duration < 6 ? 'جرّب افتتاحية سريعة ومباشرة' : data.duration > 35 ? 'اختبر نسخة أقصر للفيديو' : 'مدة الفيديو ضمن نطاق مناسب للاختبار');
    return tips.slice(0, 4);
  }

  function formatBytes(bytes) {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} كيلوبايت`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} ميغابايت`;
  }

  function showMediaResult(file, data) {
    const isVideo = file.type.startsWith('video/');
    const score = mediaScore(data, isVideo);
    const state = scoreClass(score);
    mediaResult.replaceChildren();
    const preview = document.createElement('div');
    preview.className = 'media-preview';
    const media = document.createElement(isVideo ? 'video' : 'img');
    media.src = mediaUrl;
    media.alt = isVideo ? 'معاينة الفيديو المختار' : 'معاينة صورة الإعلان المختارة';
    if (isVideo) { media.controls = true; media.muted = true; media.playsInline = true; }
    preview.append(media);
    const info = document.createElement('div');
    info.className = 'media-info';
    const title = document.createElement('div');
    title.className = 'media-file-label';
    const name = document.createElement('b');
    name.textContent = file.name;
    const remove = document.createElement('button');
    remove.className = 'remove-file';
    remove.type = 'button';
    remove.textContent = 'إزالة';
    remove.addEventListener('click', resetMedia);
    title.append(name, remove);
    const scoreRow = document.createElement('div');
    scoreRow.className = 'media-score-row';
    const scoreEl = document.createElement('span');
    scoreEl.className = `media-score ${state === 'high' ? '' : `score-${state}`}`;
    scoreEl.innerHTML = `${score}<small>/ ١٠٠</small>`;
    const quality = document.createElement('span');
    quality.className = `media-quality ${state === 'high' ? '' : `quality-${state}`}`;
    quality.textContent = state === 'high' ? 'مؤشرات بصرية جيدة' : state === 'mid' ? 'فرصة للتحسين' : 'مؤشرات تحتاج مراجعة';
    scoreRow.append(scoreEl, quality);
    const details = document.createElement('p');
    const duration = isVideo && Number.isFinite(data.duration) ? ` · ${Math.round(data.duration)} ثانية` : '';
    details.className = 'media-detail';
    details.textContent = `${data.width} × ${data.height}${duration} · ${formatBytes(file.size)}`;
    const insights = document.createElement('div');
    insights.className = 'insight-list';
    mediaInsights(data, isVideo).forEach(text => {
      const pill = document.createElement('span');
      pill.className = 'insight-pill';
      pill.textContent = text;
      insights.append(pill);
    });
    const caveat = document.createElement('p');
    caveat.className = 'media-caveat';
    caveat.textContent = 'تقييم تقني مبسّط للضوء والتباين والألوان والدقة والمدة. لا يحلل محتوى الرسالة أو الجمهور، ولا يتنبأ بالمبيعات أو يضمن النجاح.';
    info.append(title, scoreRow, details, insights, caveat);
    mediaResult.append(preview, info);
    mediaResult.hidden = false;
    dropzone.classList.add('has-file');
  }

  async function handleFile(file) {
    const error = $('#media-error');
    error.hidden = true;
    if (!file) return;
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      error.textContent = 'اختر ملف صورة أو فيديو مدعومًا.';
      error.hidden = false;
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      error.textContent = 'حجم الملف أكبر من ١٠٠ ميغابايت. اختر ملفًا أصغر.';
      error.hidden = false;
      return;
    }
    resetMedia(false);
    mediaUrl = URL.createObjectURL(file);
    mediaResult.hidden = true;
    const loading = document.createElement('div');
    loading.className = 'media-result';
    loading.textContent = 'جارٍ تحليل المؤشرات البصرية محليًا…';
    mediaResult.replaceChildren(loading);
    mediaResult.hidden = false;
    try {
      const data = file.type.startsWith('image/') ? await analyzeImage(file) : await analyzeVideo(file);
      showMediaResult(file, data);
    } catch (reason) {
      resetMedia(false);
      error.textContent = reason.message || 'تعذّر تحليل الملف. جرّب صورة أو فيديو آخر.';
      error.hidden = false;
    }
  }

  function resetMedia(clearInput = true) {
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    mediaUrl = null;
    mediaResult.replaceChildren();
    mediaResult.hidden = true;
    dropzone.classList.remove('has-file');
    if (clearInput) fileInput.value = '';
  }

  dropzone.addEventListener('click', event => {
    if (event.target.closest('button')) return;
    fileInput.click();
  });
  dropzone.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', () => handleFile(fileInput.files && fileInput.files[0]));
  ['dragenter', 'dragover'].forEach(name => dropzone.addEventListener(name, event => { event.preventDefault(); dropzone.classList.add('dragging'); }));
  ['dragleave', 'drop'].forEach(name => dropzone.addEventListener(name, event => { event.preventDefault(); dropzone.classList.remove('dragging'); }));
  dropzone.addEventListener('drop', event => handleFile(event.dataTransfer.files && event.dataTransfer.files[0]));
})();
