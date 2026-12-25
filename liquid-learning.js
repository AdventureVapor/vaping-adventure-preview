'use strict';

(() => {
  const boards = [
    ['Was du hier lernst', 'Ein Gemisch besteht rechnerisch aus Teilmengen. Du lernst, Prozentangaben, Mengen und Verhältnisse ineinander umzurechnen. Die Zahlen sind Übungswerte, keine Rezeptvorschläge.', 'Welche Angaben brauchst du, um aus einem Prozentsatz eine Menge zu bestimmen?'],
    ['Basis, Trägerstoffe und Aroma', 'Propylenglykol (PG) und Glycerin (VG) sind Trägerstoffe. „Base“ bezeichnet die Grundlage; „Aroma“ beschreibt die geschmackgebende Komponente. Die Bezeichnung sagt noch nichts über die Eignung eines Produkts zum Inhalieren aus.', 'Trägerstoff und geschmackgebende Komponente erfüllen unterschiedliche Aufgaben.'],
    ['Etikett zuerst lesen', 'Volumen, Konzentration und Zusammensetzung sind verschiedene Angaben. Ein Flaschenvolumen ist nicht automatisch der aktuelle Inhalt. Aus „Lebensmittelaroma“ lässt sich keine Eignung zum Inhalieren ableiten.', '50 ml auf einer Flasche und 50 % in einer Tabelle bedeuten nicht dasselbe.'],
    ['Milliliter und Liter', 'Rechne in einer einheitlichen Einheit, bevor du Werte addierst oder vergleichst. Ein Liter entspricht 1.000 Millilitern. Gramm beschreiben eine Masse, Milliliter ein Volumen; ohne Dichte lassen sie sich nicht gleichsetzen.', '0,08 l entsprechen 80 ml.'],
    ['Prozent in Milliliter umrechnen', 'Teile den Prozentsatz durch 100 und multipliziere mit dem Gesamtvolumen. Das „Ganze“ ist dabei die Zielmenge, nicht die Menge einer einzelnen Komponente.', 'In einer Wasserübung sind 12 % von 50 ml genau 6 ml.'],
    ['Die Restmenge bestimmen', 'Ziehe die bekannte Teilmenge von der Zielmenge ab. Ergibt sich ein negativer Rest, passen die Eingaben nicht zusammen. Die Teilmengen müssen sich zur Zielmenge addieren.', 'Sind von 50 ml Übungsmenge 6 ml für A vorgesehen, bleiben 44 ml für B.'],
    ['Von Millilitern zurück zu Prozent', 'Teile die Teilmenge durch die Gesamtmenge und multipliziere mit 100. Bei einer Gesamtmenge von null ist die Rechnung nicht definiert.', '15 ml von 60 ml sind 25 %.'],
    ['Verhältnis lesen und teilen', '2 : 3 bedeutet zwei Teile A für drei Teile B, insgesamt fünf gleich große Teile. Teile die Gesamtmenge durch fünf, um einen Teil zu erhalten.', 'Bei 50 ml ergeben sich 20 ml A und 30 ml B.'],
    ['PG/VG-Kennzeichnung einordnen', 'Ein Verhältnis mit ausdrücklicher Reihenfolge PG/VG beschreibt zuerst PG und dann VG. Andere Bestandteile können die Zusammensetzung des fertigen Produkts verändern. Ein Verhältnis ist keine Aussage über gesundheitliche Unbedenklichkeit.', 'Vergewissere dich vor dem Vergleichen, welche Reihenfolge auf dem Etikett steht.'],
    ['Mit dem Rechner üben', 'Wähle Prozentrechnung oder Verhältnisrechnung. Trage eine Zielmenge und den Anteil oder die Teile ein. Der Rechner zeigt A, B und ihre Summe. Du kannst Dezimalkomma oder Dezimalpunkt verwenden.', 'Teste 62,5 ml bei 12 % und prüfe, ob die Ergebnisse zusammen 62,5 ml ergeben.'],
    ['Rechenfehler erkennen', 'Prüfe Einheit, Reihenfolge und Gesamtmenge. Ein Prozentwert größer als 100 ist in diesem Zweikomponentenmodell ungültig. Runde erst das angezeigte Ergebnis, nicht die Zwischenwerte.', '2 : 3 ist ein anderes Verhältnis als 3 : 2.'],
    ['Sicherheit und Abschluss', 'Der Rechner arbeitet nur mit neutralen Übungsmengen und berechnet weder Nikotinmengen noch Dosierungen. Keine unbekannten Flüssigkeiten verwenden; tatsächliche Produkte beschriftet und kindersicher aufbewahren. Mathematische Plausibilität ist keine Sicherheitsprüfung.', 'Im Abschlusstest prüfst du Rechenwege, Etikettbegriffe und die Grenzen des Rechners.']
  ];
  const questions = [
    ['Welche Einheit beschreibt ein Volumen?', ['Gramm', 'Milliliter', 'Prozent'], 1],
    ['Was bedeutet „Base“ in diesem Kurs?', ['Die geschmackgebende Komponente', 'Die Flaschengröße', 'Die Grundlage'], 2],
    ['Was belegt die Bezeichnung „Lebensmittelaroma“?', ['Keine Eignung zum Inhalieren', 'Eine geprüfte Eignung zum Inhalieren', 'Die genaue Dichte'], 0],
    ['Wie viele Milliliter sind 0,08 l?', ['8', '800', '80'], 2],
    ['Wie viel sind 12 % von 50 ml?', ['6 ml', '12 ml', '24 ml'], 0],
    ['Zielmenge 50 ml, Teil A 6 ml: Wie groß ist B?', ['56 ml', '44 ml', '8 ml'], 1],
    ['Wie viel Prozent sind 15 ml von 60 ml?', ['15 %', '45 %', '25 %'], 2],
    ['Wie viele Teile hat das Verhältnis 2 : 3 insgesamt?', ['5', '6', '3'], 0],
    ['Wie viel gehört bei 50 ml im Verhältnis 2 : 3 zu B?', ['20 ml', '30 ml', '25 ml'], 1],
    ['Was bezeichnet bei der Reihenfolge PG/VG die erste Zahl?', ['VG', 'Aroma', 'PG'], 2],
    ['Warum ist 110 % als Teil einer Zielmenge unzulässig?', ['Es wäre mehr als die gesamte Zielmenge', 'Es wäre genau die Hälfte', 'Die Einheit müsste Gramm sein'], 0],
    ['Wann sollte man Rechenergebnisse runden?', ['Vor der Umrechnung', 'Erst am Ende', 'Nach jedem Zwischenschritt'], 1],
    ['Was ergibt 2 : 3 im Vergleich zu 3 : 2?', ['Dasselbe für A und B', 'Immer gleiche Teilmengen', 'Die Anteile sind vertauscht'], 2],
    ['Berechnet der Übungsrechner Nikotinmengen?', ['Nein', 'Ja, immer', 'Nur bei großen Mengen'], 0],
    ['Was ist eine sinnvolle Kontrolle der Volumenrechnung?', ['Nur die Farbe ansehen', 'A und B addieren und mit der Zielmenge vergleichen', 'A und B multiplizieren'], 1]
  ];

  const course = {
    id: 'liquid-calculator',
    liquidBoards: true,
    title: 'Liquid selber mischen – der Rechenkurs',
    level: 'Grundlagen',
    description: '12 Lerntafeln, ein Übungsrechner für Mengen und Verhältnisse und 15 Testfragen.',
    printLessons: boards.map(board => board.slice()),
    lessons: boards.map(([title, body]) => title + ' – ' + body),
    questions,
    disclaimer: 'Werbefreier Rechenunterricht mit neutralen Beispielen. Keine Nikotindosierung oder Empfehlung zum Inhalieren.'
  };

  function decimal(raw) {
    const input = String(raw ?? '').trim();
    return /^\d{1,5}(?:[.,]\d{1,3})?$/.test(input) ? Number(input.replace(',', '.')) : NaN;
  }

  function calculate({ mode, total, percent, a, b }) {
    const volume = decimal(total);
    if (!Number.isFinite(volume) || volume <= 0 || volume > 10000) {
      return { error: 'Gib eine Zielmenge größer als 0 und höchstens 10.000 ml ein.' };
    }
    let fraction;
    if (mode === 'percent') {
      const rate = decimal(percent);
      if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        return { error: 'Gib einen Anteil von 0 bis 100 % ein.' };
      }
      fraction = rate / 100;
    } else if (mode === 'ratio') {
      const left = decimal(a), right = decimal(b);
      if (!Number.isFinite(left) || !Number.isFinite(right) || left + right <= 0) {
        return { error: 'Gib zwei nicht negative Teile ein. Mindestens ein Teil muss größer als 0 sein.' };
      }
      fraction = left / (left + right);
    } else {
      return { error: 'Wähle eine Rechenart.' };
    }
    const first = volume * fraction;
    return { total: volume, a: first, b: volume - first };
  }

  function open({ view, currentCourse, header, overview, saveScore, esc }) {
    const total = boards.length;
    const answers = Array(questions.length).fill(null);
    const defaults = { mode: 'percent', total: '50', percent: '12', a: '2', b: '3' };
    let values = { ...defaults }, lastStep = 0;
    const format = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 8 });
    const button = (action, text, disabled = false, primary = false) =>
      '<button type="button" class="btn '+(primary?'primary':'soft')+'" data-liquid-action="'+action+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
    const field = (name, label) => '<label>'+label+'<input class="field" name="'+name+'" type="text" inputmode="decimal" maxlength="9" value="'+esc(values[name])+'"></label>';

    function render(step) {
      const calculator = step === 'calculator', quiz = step === total;
      const label = calculator ? 'Rechner' : quiz ? 'Wissenstest' : 'Tafel '+(step+1)+' von '+total;
      const progress = calculator ? '' : '<div class="cang-progress" aria-hidden="true"><span style="width:'+((quiz?1:(step+1)/total)*100)+'%"></span></div>';
      let body;
      if (calculator) {
        body = '<h2 id="liquid-heading" tabindex="-1">Mengen- und Verhältnisrechner</h2><p>Rechne mit zwei neutralen Komponenten A und B. Die Eingaben bleiben nur in diesem geöffneten Kurs.</p>'+
          '<form id="liquid-calc-form"><div class="liquid-inputs"><label>Rechenart<select class="field" name="mode">'+
          '<option value="percent"'+(values.mode==='percent'?' selected':'')+'>Anteil in Prozent</option><option value="ratio"'+(values.mode==='ratio'?' selected':'')+'>Verhältnis A : B</option></select></label>'+
          field('total','Zielmenge in ml')+'<div class="liquid-inputs liquid-mode" data-mode="percent">'+field('percent','Anteil A in %')+'</div>'+
          '<div class="liquid-inputs liquid-mode" data-mode="ratio">'+field('a','Teile A')+field('b','Teile B')+'</div></div>'+
          '<p class="tagline">Komma oder Punkt, bis zu drei Nachkommastellen.</p><div class="cang-course-actions">'+button('return','← Zurück zum Kurs')+
          button('reset','Beispielwerte zurücksetzen')+'<button type="submit" class="btn primary">Berechnen</button></div>'+
          '<output class="liquid-result" aria-live="polite"></output></form>';
      } else if (quiz) {
        body = '<h2 id="liquid-heading" tabindex="-1">Wissenstest</h2><p>15 Fragen. Mit mindestens 12 richtigen Antworten ist der Test bestanden.</p>'+
          '<form id="liquid-quiz-form">'+questions.map(([question, opts], i) =>
            '<fieldset class="formrow course-question cang-question"><legend>'+(i+1)+'. '+esc(question)+'</legend>'+
            opts.map((answer,j)=>'<label><input type="radio" name="lq'+i+'" value="'+j+'" required'+(answers[i]===j?' checked':'')+'> '+esc(answer)+'</label>').join('')+'</fieldset>'
          ).join('')+'<div class="cang-course-actions">'+button('prev','← Zurück zu Tafel '+total)+'<button type="submit" class="btn primary">Test auswerten</button></div></form>';
      } else {
        const [title, content, example] = boards[step];
        body = '<h2 id="liquid-heading" tabindex="-1">'+esc(title)+'</h2><p>'+esc(content)+'</p>'+
          '<aside class="liquid-example"><strong>Zum Mitdenken</strong><p>'+esc(example)+'</p></aside><div class="cang-course-actions">'+
          button('prev','← Vorherige Tafel',step===0)+button('next',step===total-1?'Zum Wissenstest →':'Nächste Tafel →',false,true)+'</div>';
      }
      view.innerHTML = header('MY VAPING EDUCATION',esc(currentCourse.title),esc(currentCourse.description),'')+
        '<div class="cang-course-toolbar liquid-toolbar">'+button('exit','← Zur Kursübersicht')+'<span class="pill">'+label+'</span>'+
        (calculator?'':button('calculator','Rechner öffnen'))+'</div>'+
        '<section class="card cang-lesson-card">'+progress+body+'</section><p class="tagline">'+esc(currentCourse.disclaimer)+'</p>';
      view.querySelector('#liquid-heading').focus();
      for (const control of view.querySelectorAll('[data-liquid-action]')) {
        control.onclick = () => {
          switch (control.dataset.liquidAction) {
            case 'exit': overview(); break;
            case 'prev': render(step-1); break;
            case 'next': render(step+1); break;
            case 'calculator': lastStep=step; render('calculator'); break;
            case 'return': render(lastStep); break;
            case 'reset': values={ ...defaults }; render('calculator'); break;
          }
        };
      }
      if (calculator) {
        const form = view.querySelector('#liquid-calc-form');
        const update = () => {
          values = Object.fromEntries(new FormData(form));
          for (const fields of form.querySelectorAll('.liquid-mode')) fields.hidden = fields.dataset.mode !== values.mode;
          const result = calculate(values);
          form.querySelector('output').textContent = result.error ||
            'Teil A: '+format.format(result.a)+' ml · Teil B: '+format.format(result.b)+' ml · Gesamt: '+format.format(result.total)+' ml';
        };
        form.oninput = update;
        form.onchange = update;
        form.onsubmit = event => { event.preventDefault(); update(); };
        update();
      } else if (quiz) {
        const form = view.querySelector('#liquid-quiz-form');
        form.onchange = event => {
          if (event.target.name?.startsWith('lq')) answers[Number(event.target.name.slice(2))] = Number(event.target.value);
        };
        form.onsubmit = event => {
          event.preventDefault();
          if (answers.some(answer => answer === null)) return;
          saveScore(answers.reduce((score, answer, i) => score + Number(answer === questions[i][2]), 0), questions.length);
        };
      }
    }
    render(0);
  }

  const api = { course, calculate, open };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.MVA_LIQUID_LEARNING = api;
})();
