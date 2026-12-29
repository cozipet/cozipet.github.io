fetch('page.html').then(r=>r.text()).then(t=>{const o=/<html[^>]*data-open/.test(t);document.open();document.write(t);document.close();if(o)document.documentElement.setAttribute('data-open','')})
