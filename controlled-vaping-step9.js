(function (root) {
  'use strict';
  const keys = ['health', 'housing', 'work', 'finances', 'legal', 'mental', 'social'];
  const copies = {
    de: {
      intro: ['Belastungen des täglichen Lebens können dein Vorhaben, deinen Vape-Konsum zu verändern, durchkreuzen. Diese Belastungen reichen von kleinen Ärgerlichkeiten wie einem verpassten Bus über permanent nagende „Energiefresser“ im Alltag (z. B. Auseinandersetzungen mit Freunden oder Partnern) bis hin zu einschneidenden Ereignissen wie dem Tod eines nahestehenden Menschen, einer schweren Erkrankung, einer Trennung oder dem Verlust von Wohnung oder Arbeit.', 'Sammle zunächst in Abschnitt 9.1, was dir im Alltag immer wieder zu schaffen macht.', 'In Abschnitt 9.2 sind einzelne Lebensbereiche aufgelistet. Prüfe, wie sehr dich diese zurzeit belasten – egal, ob die Belastungen mit deinem Vapen zusammenhängen oder nicht.'],
      everyday: '9.1 – Alles, was mich im Alltag belastet', everydayLabel: 'Meine Notizen', checklist: '9.2 – Checkliste: Belastungsfaktoren im Lebensalltag', question: 'Wie sehr belasten dich zurzeit die folgenden Lebensbereiche? Wähle jeweils die passende Stufe aus.',
      areas: [['Gesundheit','z. B. Bronchitis, Erkrankungen, Verletzungen, Wunden'], ['Wohnsituation','z. B. schlechte Wohnverhältnisse, Wohnungslosigkeit'], ['Arbeitssituation','z. B. unbefriedigende Arbeitsverhältnisse, Arbeitslosigkeit'], ['Finanzielle Situation','z. B. Schulden, Armut, zu wenig Geld'], ['Rechtliche Situation','z. B. ausstehende Verfahren, MPU, JVA-Aufenthalt'], ['Psychische Situation','z. B. Ängste, Depressionen, Einsamkeit, Gewaltausbrüche, Psychose'], ['Soziale Situation','z. B. Streit mit Familie oder Freunden, fehlende Freundschaften, Trennung von Kindern']],
      levels: ['Gar nicht','Wenig','Mittel','Stark','Sehr stark'], details: 'Eigene Belastungen / Notizen', reset: 'Auswahl zurücksetzen', main: 'Meine größte Belastung und deren mögliche Ursachen', description: 'Beschreibung meiner größten Belastung', causes: '(Mögliche) Ursachen', cause: 'Mögliche Ursache', recommendations: 'Empfehlungen zur Bewältigung von Belastungen', strategies: 'Als hilfreich zur Bewältigung von Belastungen haben sich vier allgemeine Strategien erwiesen:', tips: ['Gehe Probleme und Belastungen aktiv an.', 'Suche bei anderen Menschen Unterstützung.', 'Überprüfe, ob du durch eine gelassenere Einstellung manche Probleme oder Belastungen entschärfen kannst.', 'Tue dir etwas Gutes.'],
      privacy: 'Deine Angaben sind freiwillig und werden nur in deinem privaten MVA-Spielstand gespeichert. Lass Felder frei, wenn du nichts eintragen möchtest.', save: 'Antworten speichern', saved: 'Antworten übernommen. Beachte den Speicherstatus der App.', print: 'Drucken / als PDF speichern', unavailable: 'Drucken nicht verfügbar', printTitle: 'My Vaping Adventure – Schritt 9: Belastungen erkennen'
    },
    en: {
      intro: ['Everyday stresses can disrupt your plans to change your vaping habits. They range from minor frustrations such as missing a bus to persistent drains on your energy (e.g. disagreements with friends or partners), and major events such as the death of someone close to you, serious illness, separation, or losing your home or job.', 'First, use section 9.1 to note what repeatedly causes you difficulties in everyday life.', 'Section 9.2 lists different areas of life. Consider how stressful each is for you right now, whether or not it relates to your vaping.'],
      everyday: '9.1 – Everything that causes me stress in everyday life', everydayLabel: 'My notes', checklist: '9.2 – Checklist: everyday stressors', question: 'How stressful are the following areas of life for you right now? Choose one level for each.',
      areas: [['Health','e.g. bronchitis, illnesses, injuries, wounds'], ['Housing','e.g. poor living conditions, homelessness'], ['Work','e.g. unsatisfactory working conditions, unemployment'], ['Financial situation','e.g. debt, poverty, insufficient money'], ['Legal situation','e.g. pending proceedings, driving fitness assessment, imprisonment'], ['Mental wellbeing','e.g. anxiety, depression, loneliness, outbursts of violence, psychosis'], ['Social situation','e.g. conflict with family or friends, lack of friendships, separation from children']],
      levels: ['Not at all','A little','Moderately','Strongly','Very strongly'], details: 'My own stressors / notes', reset: 'Clear selection', main: 'My biggest stressor and its possible causes', description: 'Description of my biggest stressor', causes: 'Possible causes', cause: 'Possible cause', recommendations: 'Recommendations for coping with stress', strategies: 'Four general strategies can help when dealing with stress:', tips: ['Take active steps to address problems and stressors.', 'Seek support from other people.', 'Consider whether a calmer attitude could ease some problems or stressors.', 'Do something good for yourself.'],
      privacy: 'Your answers are optional and are saved only in your private MVA save. Leave any fields blank if you prefer.', save: 'Save answers', saved: 'Answers recorded. Check the app’s save status.', print: 'Print / save as PDF', unavailable: 'Printing unavailable', printTitle: 'My Vaping Adventure – Step 9: Recognise stressors'
    },
    fr: {
      intro: ['Les difficultés du quotidien peuvent perturber ton projet de modifier ta consommation de vapotage. Elles vont des petits désagréments, comme rater un bus, aux tensions persistantes qui épuisent ton énergie (p. ex. des désaccords avec des amis ou ton partenaire), jusqu’aux événements marquants : décès d’un proche, maladie grave, séparation ou perte de ton logement ou de ton emploi.', 'Dans la section 9.1, note d’abord ce qui te pèse régulièrement au quotidien.', 'La section 9.2 présente différents domaines de la vie. Évalue à quel point ils te pèsent actuellement, qu’ils soient liés ou non à ton vapotage.'],
      everyday: '9.1 – Tout ce qui me pèse au quotidien', everydayLabel: 'Mes notes', checklist: '9.2 – Liste de contrôle : sources de stress au quotidien', question: 'À quel point les domaines suivants te pèsent-ils actuellement ? Choisis un niveau pour chacun.',
      areas: [['Santé','p. ex. bronchite, maladies, blessures, plaies'], ['Logement','p. ex. mauvaises conditions de logement, absence de domicile'], ['Travail','p. ex. conditions de travail insatisfaisantes, chômage'], ['Situation financière','p. ex. dettes, pauvreté, manque d’argent'], ['Situation juridique','p. ex. procédures en cours, évaluation de l’aptitude à conduire, incarcération'], ['Bien-être psychique','p. ex. angoisses, dépression, solitude, accès de violence, psychose'], ['Situation sociale','p. ex. conflits avec la famille ou les amis, manque d’amitiés, séparation des enfants']],
      levels: ['Pas du tout','Un peu','Moyennement','Fortement','Très fortement'], details: 'Mes propres difficultés / notes', reset: 'Effacer la sélection', main: 'Ma plus grande difficulté et ses causes possibles', description: 'Description de ma plus grande difficulté', causes: 'Causes possibles', cause: 'Cause possible', recommendations: 'Recommandations pour faire face aux difficultés', strategies: 'Quatre stratégies générales peuvent aider à faire face aux difficultés :', tips: ['Agis pour résoudre les problèmes et les difficultés.', 'Cherche du soutien auprès des autres.', 'Demande-toi si une attitude plus sereine pourrait atténuer certaines difficultés.', 'Fais quelque chose qui te fait du bien.'],
      privacy: 'Tes réponses sont facultatives et enregistrées uniquement dans ta sauvegarde MVA privée. Tu peux laisser les champs vides.', save: 'Enregistrer les réponses', saved: 'Réponses prises en compte. Vérifie le statut de sauvegarde de l’application.', print: 'Imprimer / Enregistrer en PDF', unavailable: 'Impression indisponible', printTitle: 'My Vaping Adventure – Étape 9 : Identifier les sources de stress'
    }
  };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const copy = lang => copies[lang] || copies.de;
  const validRating = value => ['1','2','3','4','5'].includes(String(value)) ? String(value) : '';
  const text = value => typeof value === 'string' ? value : '';
  function render(saved = {}, lang = 'de') {
    const c = copy(lang);
    const label = (key, title, value, rows) => '<label class="cv9-field"><span>'+escape(title)+'</span><textarea class="field" rows="'+rows+'" maxlength="10000" data-cv9-field="'+key+'">'+escape(text(value))+'</textarea></label>';
    const areas = keys.map((key, index) => {
      const [title, example] = c.areas[index], item = saved?.areas?.[key];
      const options = c.levels.map((level, i) => '<label class="cv9-choice"><input type="radio" name="cv9-rating-'+key+'" value="'+(i+1)+'" data-cv9-rating="'+key+'" aria-label="'+escape(title+' – '+level)+'"'+(validRating(item?.rating)===String(i+1)?' checked':'')+'><span>'+escape(level)+'</span></label>').join('');
      return '<fieldset class="cv9-area" data-cv9-area="'+key+'"><legend>'+escape(title)+'</legend><p class="muted cv9-example">'+escape(example)+'</p><div class="cv9-scale">'+options+'</div><button type="button" class="btn soft cv9-reset" data-cv9-reset="'+key+'" aria-label="'+escape(title+' – '+c.reset)+'">'+escape(c.reset)+'</button>'+label('area-'+key,c.details,item?.notes,3)+'</fieldset>';
    }).join('');
    const causes = Array.from({length:5}, (_, i) => label('cause-'+i, (i+1)+'. '+c.cause, saved?.causes?.[i],2)).join('');
    return '<section class="card cv-step-card cv-step9-stressors" id="cv9-step"><div class="cv9-intro">'+c.intro.map(p=>'<p>'+escape(p)+'</p>').join('')+'</div><p class="muted cv9-privacy">'+escape(c.privacy)+'</p><section class="cv9-section"><h2>'+escape(c.everyday)+'</h2>'+label('everyday',c.everydayLabel,saved?.everyday,12)+'</section><section class="cv9-section"><h2>'+escape(c.checklist)+'</h2><p>'+escape(c.question)+'</p><div class="cv9-areas">'+areas+'</div></section><section class="cv9-section"><h2>'+escape(c.main)+'</h2>'+label('main',c.description,saved?.main,6)+'<h3>'+escape(c.causes)+'</h3>'+causes+'</section><section class="cv9-section"><h2>'+escape(c.recommendations)+'</h2><p>'+escape(c.strategies)+'</p><ul class="cv9-tips">'+c.tips.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ul></section><div class="row mobile-stack cv9-actions"><button type="button" class="btn soft" id="cv9-print">'+escape(c.print)+'</button><button type="button" class="btn primary" id="cv9-save">'+escape(c.save)+'</button></div></section>';
  }
  function collect(section) {
    const field = key => section.querySelector('[data-cv9-field="'+key+'"]')?.value || '';
    return { everyday: field('everyday'), areas: Object.fromEntries(keys.map(key => [key, { rating: validRating(section.querySelector('[data-cv9-rating="'+key+'"]:checked')?.value), notes: field('area-'+key) }])), main: field('main'), causes: Array.from({length:5}, (_, i) => field('cause-'+i)) };
  }
  function print(section, lang, notify) {
    const c = copy(lang), report = document.createElement('section'), heading = document.createElement('h1'), clone = section.cloneNode(true);
    report.id = 'mva-cv9-print-report'; report.lang = lang; heading.textContent = c.printTitle; report.appendChild(heading);
    const inputs = Array.from(section.querySelectorAll('textarea,input[type="radio"]'));
    clone.querySelectorAll('textarea,input[type="radio"]').forEach((input, i) => {
      const source = inputs[i], replacement = document.createElement(source.tagName === 'TEXTAREA' ? 'div' : 'span');
      replacement.className = source.tagName === 'TEXTAREA' ? 'cv9-print-value' : 'cv9-print-mark';
      replacement.textContent = source.tagName === 'TEXTAREA' ? source.value : source.checked ? '☑ ' : '☐ ';
      input.replaceWith(replacement);
    });
    clone.removeAttribute('id'); clone.querySelectorAll('button,.cv9-privacy').forEach(node => node.remove()); report.appendChild(clone);
    document.getElementById(report.id)?.remove(); document.body.appendChild(report);
    const cleanup=()=>{report.remove();window.removeEventListener('afterprint',cleanup)};
    window.addEventListener('afterprint',cleanup);
    try { window.print(); } catch (_) { cleanup(); notify(c.unavailable); }
  }
  function bind(container, {lang='de', onSave, notify=()=>{}} = {}) {
    const section = container.querySelector('#cv9-step');
    if (!section) return;
    section.querySelectorAll('[data-cv9-reset]').forEach(button => button.addEventListener('click', () => section.querySelectorAll('[data-cv9-rating="'+button.dataset.cv9Reset+'"]').forEach(input=>{input.checked=false;})));
    section.querySelector('#cv9-save').addEventListener('click', () => { onSave(collect(section)); notify(copy(lang).saved); });
    section.querySelector('#cv9-print').addEventListener('click', () => print(section, lang, notify));
  }
  root.MVAControlledVapingStep9 = Object.freeze({render, collect, bind});
})(window);
