(() => {
  const questions = document.querySelectorAll('.faq button');
  for (const button of questions) {
    button.onclick = () => {
      for (const question of questions) {
        const open = question === button && question.getAttribute('aria-expanded') !== 'true';
        question.setAttribute('aria-expanded', String(open));
        document.getElementById(question.getAttribute('aria-controls')).setAttribute('aria-hidden', String(!open));
      }
    };
  }
})();
