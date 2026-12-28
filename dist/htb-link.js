// Open the owner's GitHub, LinkedIn, HTB, and CTFtime profiles in the 3D ending (icon-only marks on the right).
export function createHTB(host, config = {}) {
  const dock = document.createElement('div');
  dock.className = 'htb-dock';
  dock.hidden = true;

  function makeBadge(href, ariaLabel, title, imgSrc, imgAlt, extraClass = '') {
    const link = document.createElement('a');
    link.className = extraClass ? `htb-launch ${extraClass}` : 'htb-launch';
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.textDecoration = 'none';
    link.setAttribute('aria-label', ariaLabel);
    link.title = title;
    const logo = document.createElement('img');
    logo.src = imgSrc;
    logo.alt = imgAlt;
    link.append(logo);
    return link;
  }

  const githubLink = makeBadge(
    config.github || 'https://github.com/Shlok-Parekh09',
    'Open my GitHub profile (opens in a new tab)',
    'GitHub',
    '/orbit/icons/github-mark.svg',
    'GitHub',
    'github-launch',
  );

  const linkedinLink = makeBadge(
    config.linkedin || 'https://www.linkedin.com/in/shlok-parekh-a41239322/',
    'Open my LinkedIn profile (opens in a new tab)',
    'LinkedIn',
    '/orbit/icons/linkedin.svg',
    'LinkedIn',
    'linkedin-launch',
  );

  const htbLink = makeBadge(
    config.profile || 'https://profile.hackthebox.com/profile/019e6a96-9db2-712c-94a2-df18d868630a',
    'Open my Hack The Box profile (opens in a new tab)',
    'Hack The Box',
    '/orbit/icons/htb-mark.svg',
    'Hack The Box',
  );

  const ctftimeLink = makeBadge(
    config.ctftime || 'https://ctftime.org/team/438429',
    'Open my CTFtime team profile (opens in a new tab)',
    'CTFtime',
    '/orbit/icons/ctftime-mark.svg',
    'CTFtime',
    'ctftime-launch',
  );

  dock.append(githubLink, linkedinLink, htbLink, ctftimeLink);
  host.append(dock);
  return {
    setVisible(visible) { dock.hidden = !visible; },
    dispose() { dock.remove(); },
  };
}
