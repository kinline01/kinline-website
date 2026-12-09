document.documentElement.classList.add('js');
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const FR=(document.documentElement.lang||'').startsWith('fr');
  const S=FR?{
    exit:'https://meteo.gc.ca',copied:'Copié : ',msgCopied:'Message copié',copyFail:'La copie n\'a pas fonctionné. Écrivez à support@kinline.ca',
    set:m=>'Minuterie réglée à '+m+' minutes. Dans cette démo, chaque seconde compte pour une minute.',
    run:'La minuterie est lancée. Touchez « Ça va » en tout temps pour l\'arrêter.',
    up:'<b>Le temps est écoulé.</b> Dans la vraie appli, le téléphone sonne d\'abord. S\'il n\'y a toujours pas de réponse, l\'équipe d\'intervention de la personne est alertée. Si quelqu\'un ne respire pas, composez le 911.',
    again:'Réessayer',restart:'Recommencer',ok:'Vous avez confirmé que ça va. Personne n\'est alerté et la minuterie s\'arrête.',
    req:'Ce champ est obligatoire.',bademail:'Veuillez entrer une adresse courriel valide.',
    subj:'Partenariat Kinline : ',f:['Nom','Organisation','Type','Ville ou communauté','Courriel'],to:'À',subjL:'Objet',loc:'fr-CA',
    menuO:'Ouvrir le menu',menuC:'Fermer le menu'
  }:{
    exit:'https://weather.gc.ca',copied:'Copied ',msgCopied:'Message copied',copyFail:'Copy failed. Email support@kinline.ca',
    set:m=>'Timer set for '+m+' minutes. In this demo, each second counts as one minute.',
    run:'Timer running. Tap "I\'m OK" any time to stop it.',
    up:'<b>Time\'s up.</b> In the real app, the phone alarm rings first. If there\'s still no answer, the person\'s outreach team is alerted. If someone isn\'t breathing, call 911.',
    again:'Try again',restart:'Start again',ok:'Checked in. Nobody is alerted, and the timer stops.',
    req:'This field is required.',bademail:'Please enter a valid email address.',
    subj:'Kinline partnership: ',f:['Name','Organization','Type','City / community','Email'],to:'To',subjL:'Subject',loc:'en-CA',
    menuO:'Open menu',menuC:'Close menu'
  };

  // Quick exit: leaves for a neutral site and replaces this page in history
  const leave=()=>{try{window.open(S.exit,'_self');location.replace(S.exit)}catch(e){location.href=S.exit}};
  $$('[data-exit]').forEach(b=>b.addEventListener('click',leave));
  let escAt=0;document.addEventListener('keydown',e=>{if(e.key==='Escape'){const n=Date.now();if(n-escAt<600)leave();escAt=n;}});

  // header + menu
  const hdr=$('.hdr');const onS=()=>hdr&&hdr.classList.toggle('scrolled',scrollY>8);addEventListener('scroll',onS,{passive:true});onS();
  const mb=$('.menu-btn'),nav=$('.nav');
  if(mb){mb.addEventListener('click',()=>{if(!nav.classList.contains('open')){const cb=getComputedStyle(hdr);const contained=cb.backdropFilter!=='none'||cb.transform!=='none'||cb.filter!=='none';nav.style.top=(contained?hdr.offsetHeight:Math.round(hdr.getBoundingClientRect().bottom))+'px'};const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?S.menuC:S.menuO)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded',false);mb.focus()}})}

  // reveal
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'}):null;
  $$('.rv').forEach(el=>io?io.observe(el):el.classList.add('in'));

  // count-up
  const cio='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,t=+el.dataset.count,suf=el.dataset.suffix||'';const st=performance.now();
    const f=n=>{const p=Math.min(1,(n-st)/1200),v=Math.round(t*(1-Math.pow(1-p,3)));el.textContent=v.toLocaleString(S.loc)+suf;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f);cio.unobserve(el)}),{threshold:.6}):null;
  $$('[data-count]').forEach(el=>cio&&cio.observe(el));

  // toast + copy
  const toast=$('.toast');const say=m=>{if(!toast)return;toast.textContent=m;toast.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('show'),2200)};
  $$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const v=b.dataset.copy;try{await navigator.clipboard.writeText(v);say(S.copied+v)}catch(e){say(v)}}));

  // tabs
  $$('[role=tablist]').forEach(tl=>{const tabs=$$('[role=tab]',tl);
    const sel=t=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on})};
    tabs.forEach((t,i)=>{t.addEventListener('click',()=>sel(t));t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const n=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];sel(n);n.focus()}})})});

  // timer demo (1 demo second = 1 real minute)
  const tm=$('#timer');
  if(tm){let mins=5,left=0,iv=null,total=0;const clock=$('.clock',tm),bar=$('.bar i',tm),msg=$('.timer-msg',tm),go=$('#t-start',tm),ok=$('#t-ok',tm);
    const fmt=s=>{const m=Math.floor(s/60),x=s%60;return m+':'+String(x).padStart(2,'0')};
    const show=()=>{clock.textContent=fmt(left);bar.style.width=total?((1-left/total)*100)+'%':'0%'};
    const reset=()=>{clearInterval(iv);iv=null;tm.classList.remove('alert');left=mins*60;total=0;show();go.hidden=false;ok.hidden=true;bar.style.width='0%'};
    $$('.min',tm).forEach(b=>b.addEventListener('click',()=>{$$('.min',tm).forEach(x=>x.setAttribute('aria-pressed',x===b));mins=+b.dataset.m;reset();msg.textContent=S.set(mins)}));
    go.addEventListener('click',()=>{reset();total=left;go.hidden=true;ok.hidden=false;msg.textContent=S.run;
      iv=setInterval(()=>{left=Math.max(0,left-60);show();
        if(left===0){clearInterval(iv);iv=null;tm.classList.add('alert');ok.hidden=true;go.hidden=false;go.textContent=S.again;
          msg.innerHTML=S.up}},1000)});
    ok.addEventListener('click',()=>{clearInterval(iv);iv=null;ok.hidden=true;go.hidden=false;go.textContent=S.restart;msg.textContent=S.ok;tm.classList.remove('alert')});
    reset();
  }

  // feature explorer
  const ex=$('.explorer');
  if(ex){const items=$$('.fitem',ex),img=$('.fstage img',ex),cap=$('.fcap',ex);
    const sel=it=>{items.forEach(x=>x.setAttribute('aria-selected',x===it));img.style.opacity=0;setTimeout(()=>{img.src=it.dataset.img;img.alt=it.dataset.alt;cap.textContent=it.dataset.cap;img.style.opacity=1},180)};
    items.forEach(it=>it.addEventListener('click',()=>sel(it)));}

  // how-it-works toggle
  $$('[data-seg]').forEach(g=>{const bs=$$('button',g);bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));$$('[data-view]').forEach(v=>v.hidden=v.dataset.view!==b.dataset.v)}))});

  // partner picker + form
  const PEN={
    agency:{t:'Outreach agencies',h:'Spend less time searching, and more time helping.',l:['See requests and SOS alerts in one place, as they come in','Track shelter beds, referrals and follow-ups','Consent-based charting, where members choose who sees their file','Every time a worker opens a record, it\'s logged'],a:'Help shape the first pilot, with training for your team and a direct line to us.'},
    shelter:{t:'Shelters and drop-ins',h:'An open bed only helps if someone knows about it.',l:['Share bed counts with outreach teams in real time','See requests before people arrive','Fewer wasted trips across town on cold nights'],a:'Tell us how bed updates should work at your site, and we\'ll build around it.'},
    business:{t:'Local businesses',h:'Turn a coffee into a step forward.',l:['Accept Kinline points for coffee, meals, bus tickets or essentials','Show your community you\'re in it together','You choose what you offer and how much'],a:'Be one of the first reward partners in your community.'},
    indigenous:{t:'Indigenous-led organizations',h:'Built with you, on your terms.',l:['Your community owns and controls its data, under the First Nations principles of OCAP®','Nothing launches in your community without your approval','Elder bookings and cultural programs are already built in'],a:'Start a conversation. We\'ll follow your lead on how this should work.'},
    funder:{t:'Funders and foundations',h:'Help bring Kinline to more communities.',l:['Free for members, always','Built in Canada, with records stored in Canada','Privacy and consent built in from day one'],a:'Let\'s talk about funding a pilot in a community you serve.'}
  };
  const PFR={
    agency:{t:'Organismes d\'intervention',h:'Moins de temps à chercher, plus de temps pour aider.',l:['Voyez les demandes et les alertes SOS au même endroit, dès qu\'elles arrivent','Suivez les lits en refuge, les orientations et les suivis','Un dossier fondé sur le consentement : les membres choisissent qui voit leur dossier','Chaque fois qu\'un intervenant ouvre un dossier, c\'est consigné'],a:'Aidez-nous à façonner le premier projet pilote, avec une formation pour votre équipe et une ligne directe avec nous.'},
    shelter:{t:'Refuges et centres de jour',h:'Un lit libre n\'aide que si quelqu\'un le sait.',l:['Partagez le nombre de lits disponibles avec les équipes d\'intervention en temps réel','Voyez les demandes avant l\'arrivée des gens','Moins de déplacements inutiles à travers la ville les soirs de grand froid'],a:'Dites-nous comment la mise à jour des lits devrait fonctionner chez vous, et nous l\'adapterons.'},
    business:{t:'Commerces locaux',h:'Un café peut devenir un pas en avant.',l:['Acceptez les points Kinline pour un café, un repas, un billet d\'autobus ou des articles essentiels','Montrez à votre communauté que vous êtes là','Vous choisissez ce que vous offrez, et combien'],a:'Soyez parmi les premiers partenaires de récompenses de votre communauté.'},
    indigenous:{t:'Organismes autochtones',h:'Bâti avec vous, selon vos conditions.',l:['Votre communauté possède et contrôle ses données, selon les principes de PCAP® des Premières Nations','Rien ne se lance dans votre communauté sans votre approbation','Les rendez-vous avec les aînés et les programmes culturels sont déjà intégrés'],a:'Commençons à en parler. Nous suivrons votre exemple sur la façon de faire.'},
    funder:{t:'Bailleurs de fonds et fondations',h:'Aidez à amener Kinline dans plus de communautés.',l:['Gratuit pour les membres, toujours','Conçu au Canada, avec des dossiers hébergés au Canada','Confidentialité et consentement intégrés dès le premier jour'],a:'Parlons du financement d\'un projet pilote dans une communauté que vous servez.'}
  };
  const P=FR?PFR:PEN;
  const pk=$('.picker');
  if(pk){const off=$('#offer');const sel=k=>{$$('.pick',pk).forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k));const d=P[k];
      off.querySelector('h3').textContent=d.h;off.querySelector('.kick').textContent=d.t;off.querySelector('ul').innerHTML=d.l.map(x=>'<li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>'+x+'</span></li>').join('');
      off.querySelector('.ask').textContent=d.a;const s=$('#f-type');if(s)s.value=k};
    $$('.pick',pk).forEach(b=>b.addEventListener('click',()=>sel(b.dataset.k)));
    const q=new URLSearchParams(location.search).get('type');sel(P[q]?q:'agency');}

  const form=$('#pform');
  if(form){form.addEventListener('submit',e=>{e.preventDefault();let ok=true;
      $$('[required]',form).forEach(i=>{const f=i.closest('.field');let bad=!i.value.trim();if(i.type==='email'&&i.value&&!/^\S+@\S+\.\S+$/.test(i.value))bad=true;f.classList.toggle('bad',bad);f.querySelector('.err').textContent=bad?(i.type==='email'&&i.value?S.bademail:S.req):'';if(bad&&ok){i.focus();ok=false}});
      if(!ok)return;const v=n=>(form.elements[n].value||'').trim();const typ=form.elements.type.selectedOptions[0].textContent;
      const sub=S.subj+v('org')+' ('+typ+')';
      const body=S.f[0]+': '+v('name')+'\n'+S.f[1]+': '+v('org')+'\n'+S.f[2]+': '+typ+'\n'+S.f[3]+': '+v('city')+'\n'+S.f[4]+': '+v('email')+'\n\n'+v('msg');
      const href='mailto:support@kinline.ca?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body);
      const d=$('.done',form);d.classList.add('show');$('#mail-link',d).href=href;$('#copy-msg',d).onclick=async()=>{try{await navigator.clipboard.writeText(S.to+': support@kinline.ca\n'+S.subjL+': '+sub+'\n\n'+body);say(S.msgCopied)}catch(e){say(S.copyFail)}};
      try{window.location.href=href}catch(e){}
    });
    form.addEventListener('input',e=>{const f=e.target.closest('.field');if(f&&f.classList.contains('bad')&&e.target.value.trim()){f.classList.remove('bad');f.querySelector('.err').textContent=''}});
  }
})();
