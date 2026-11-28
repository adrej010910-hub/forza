import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, Leaf, Menu, Microscope, PawPrint, ShieldCheck, X } from 'lucide-react';
import { faqs, productGroups } from './data';
import './styles.css';

const officialUrl = 'https://www.forza10.com/';

function Logo({ light = false }) {
  return <a className={`brand-logo ${light ? 'brand-logo--light' : ''}`} href="#home" aria-label="FORZA10 — на главную">FORZA<span>10</span><i>®</i></a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const links = [['#products', 'Продукты'], ['#philosophy', 'Философия'], ['#science', 'Наука'], ['#story', 'О бренде']];
  return <header className="site-header">
    <div className="header-inner container">
      <Logo />
      <nav className={`main-nav ${open ? 'main-nav--open' : ''}`} aria-label="Главная навигация">
        {links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <a className="nav-contact" href="#contacts" onClick={() => setOpen(false)}>Связаться <ArrowUpRight size={15}/></a>
      </nav>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
    </div>
  </header>;
}

function Hero() {
  return <section className="hero" id="home">
    <div className="hero-photo" role="img" aria-label="Собака на природе">
      <img src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=2200&q=90" fetchPriority="high" />
    </div>
    <div className="hero-shade" />
    <div className="container hero-content">
      <div className="eyebrow eyebrow--light"><span/> MADE IN ITALY · SINCE 1995</div>
      <h1>Здоровье<br/>через <em>питание.</em></h1>
      <p>Научный подход к питанию собак и кошек. Итальянский опыт, исследования и забота о каждом питомце.</p>
      <div className="hero-actions">
        <a className="button button--lime" href="#products">Открыть линейки <ArrowUpRight size={17}/></a>
        <a className="hero-scroll" href="#intro"><span><ArrowDown size={16}/></span> Листайте ниже</a>
      </div>
    </div>
    <div className="hero-index">01 <span>/</span> 05</div>
    <div className="hero-side-note">NATURE <b>·</b> SCIENCE <b>·</b> TASTE</div>
  </section>;
}

function Intro() {
  return <section className="intro-section section-pad" id="intro">
    <div className="container intro-grid">
      <div className="intro-label"><span className="eyebrow">01 / FORZA10 TODAY</span><div className="intro-mark">F<span>10</span></div></div>
      <div className="intro-copy">
        <h2>Питание — это больше, чем просто корм.</h2>
        <p>Это ежедневная забота, внимание к потребностям организма и стремление находить решения, которые помогают питомцам чувствовать себя хорошо.</p>
        <a className="text-link" href="#philosophy">Познакомиться с FORZA10 <ArrowUpRight size={17}/></a>
      </div>
    </div>
    <div className="container proof-row">
      <div className="proof-item"><span className="proof-icon"><Microscope/></span><div><b>Научный подход</b><small>Исследования и разработка рецептур</small></div></div>
      <div className="proof-item"><span className="proof-icon"><Leaf/></span><div><b>Внимание к составу</b><small>Выбор ингредиентов и их свойств</small></div></div>
      <div className="proof-item"><span className="proof-icon"><ShieldCheck/></span><div><b>Опыт с 1995 года</b><small>Итальянская история бренда</small></div></div>
    </div>
  </section>;
}

function ProductCard({ item, index }) {
  return <article className="product-card">
    <div className="product-image"><img src={item.image} alt={`${item.name} — направление FORZA10`} loading="lazy"/><span className="product-number">0{index + 1}</span><span className="image-corner"><ArrowUpRight size={18}/></span></div>
    <div className="product-body"><div className="product-label">{item.label}</div><h3>{item.name}</h3><p>{item.description}</p><div className="product-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
  </article>;
}

function Products() {
  const [pet, setPet] = useState('dogs');
  return <section className="products-section section-pad" id="products">
    <div className="container">
      <div className="section-heading">
        <div><span className="eyebrow">02 / PRODUCT FAMILIES</span><h2>Подходящий рацион<br/><em>для каждого.</em></h2></div>
        <p>Разные питомцы — разные потребности. Изучите основные направления FORZA10 для собак и кошек.</p>
      </div>
      <div className="product-toolbar">
        <div className="pet-tabs" role="tablist" aria-label="Выбрать животное">
          <button role="tab" aria-selected={pet === 'dogs'} className={pet === 'dogs' ? 'active' : ''} onClick={() => setPet('dogs')}><PawPrint size={17}/> Для собак</button>
          <button role="tab" aria-selected={pet === 'cats'} className={pet === 'cats' ? 'active' : ''} onClick={() => setPet('cats')}>Для кошек</button>
        </div>
        <span className="product-count">0{productGroups[pet].length} НАПРАВЛЕНИЙ</span>
      </div>
      <div className="product-grid" key={pet}>{productGroups[pet].map((item, index) => <ProductCard key={item.name} item={item} index={index}/>)}</div>
      <p className="catalog-note">Состав, назначение и доступность конкретных продуктов уточняйте в официальных материалах FORZA10 для вашего региона.</p>
    </div>
  </section>;
}

function Philosophy() {
  const points = [
    ['01', 'Источники белка', 'Внимательный выбор источников животного белка, включая рыбу и альтернативные виды мяса.'],
    ['02', 'Функциональные компоненты', 'Изучение растительных компонентов и технологий, помогающих сохранять их свойства.'],
    ['03', 'Исследования и разработки', 'Совершенствование рецептур на основе исследований питания и пищевых потребностей животных.'],
  ];
  return <section className="philosophy-section section-pad" id="philosophy">
    <div className="container philosophy-grid">
      <div className="philosophy-visual"><img src="https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1200&q=85" alt="Собака рядом с человеком" loading="lazy"/><div className="visual-caption"><span>THE FORZA10 APPROACH</span><b>Забота<br/>в каждой детали.</b></div></div>
      <div className="philosophy-copy"><span className="eyebrow">03 / OUR PHILOSOPHY</span><h2>В основе —<br/><em>осознанный выбор.</em></h2><p className="philosophy-lead">Мы верим, что качественное питание начинается с понимания того, что именно нужно животному.</p>
        <div className="principle-list">{points.map(([n, title, body]) => <div className="principle" key={n}><span>{n}</span><div><h3>{title}</h3><p>{body}</p></div></div>)}</div>
      </div>
    </div>
  </section>;
}

function Science() {
  return <section className="science-section section-pad" id="science">
    <div className="container science-inner">
      <div className="science-top"><span className="eyebrow eyebrow--light">04 / RESEARCH & DEVELOPMENT</span><span className="science-stamp">R<span>&</span>D</span></div>
      <div className="science-content"><h2>Наука —<br/>часть нашей <em>истории.</em></h2><div className="science-text"><p>История FORZA10 началась с изучения взаимосвязи питания и здоровья собак и кошек. Исследовательская работа и разработка новых формул остаются важной частью философии бренда.</p><a className="button button--outline" href={officialUrl} target="_blank" rel="noreferrer">Узнать больше о бренде <ArrowUpRight size={16}/></a></div></div>
      <div className="science-bottom"><div><b>1995</b><span>начало исследовательской истории</span></div><div><b>2009</b><span>запуск ветеринарной линейки ACTIVE</span></div><div><b>ITALY</b><span>итальянские корни бренда</span></div></div>
    </div>
  </section>;
}

function Story() {
  const milestones = [['1995', 'Основание компании SANYpet доктором Серджио Канелло.'], ['1996', 'Запуск бренда сухих кормов FORZA10 на основе рыбного протеина.'], ['2009', 'Разработка и запуск ветеринарной линейки ACTIVE с технологией AFS.'], ['2025', 'Обновление бренда и продуктовых линеек.']];
  return <section className="story-section section-pad" id="story">
    <div className="container">
      <div className="section-heading story-heading"><div><span className="eyebrow">05 / OUR STORY</span><h2>Путь, который<br/><em>начался с идеи.</em></h2></div><p>Более трёх десятилетий исследований, опыта и постоянного развития — от небольшой итальянской компании до международного бренда.</p></div>
      <div className="story-layout"><div className="story-photo"><img src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85" alt="Собаки гуляют на природе" loading="lazy"/><span>MADE IN ITALY</span></div><div className="timeline">{milestones.map(([year, text]) => <div className="timeline-item" key={year}><b>{year}</b><p>{text}</p></div>)}</div></div>
    </div>
  </section>;
}

function FAQ() {
  const [active, setActive] = useState(0);
  return <section className="faq-section section-pad">
    <div className="container faq-layout"><div><span className="eyebrow">GOOD TO KNOW</span><h2>Частые<br/><em>вопросы.</em></h2><p>Важная информация о выборе питания и линейках бренда.</p></div><div className="faq-list">{faqs.map((item, i) => <div className={`faq-item ${active === i ? 'faq-item--open' : ''}`} key={item.q}><button onClick={() => setActive(active === i ? -1 : i)} aria-expanded={active === i}><span>{item.q}</span><i><ChevronDown size={18}/></i></button>{active === i && <p>{item.a}</p>}</div>)}</div></div>
  </section>;
}

function Contact() {
  return <section className="contact-section section-pad" id="contacts">
    <div className="container contact-panel"><div><span className="eyebrow eyebrow--light">LET'S STAY IN TOUCH</span><h2>Забота начинается<br/>с <em>диалога.</em></h2><p>Больше информации о продуктах, философии и истории бренда — на официальном сайте FORZA10.</p><a className="button button--lime" href={officialUrl} target="_blank" rel="noreferrer">Официальный сайт FORZA10 <ArrowUpRight size={17}/></a></div><div className="contact-orbit"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-center">F<span>10</span></div><span className="orbit-caption">NATURE · SCIENCE · TASTE</span></div></div>
  </section>;
}

function Footer() {
  return <footer className="site-footer"><div className="container footer-main"><Logo light/><div className="footer-motto">NATURE. SCIENCE. TASTE.</div><div className="footer-links"><a href="#products">Продукты</a><a href="#philosophy">Философия</a><a href="#story">История</a><a href={officialUrl} target="_blank" rel="noreferrer">Forza10.com <ArrowUpRight size={13}/></a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} FORZA10. Все права защищены.</span><span>Информация о продуктах носит ознакомительный характер.</span><a href="#home">Наверх ↑</a></div></footer>;
}

function App() {
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    document.querySelectorAll('.reveal, .product-card, .principle, .timeline-item').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
    return () => observer.disconnect();
  }, []);
  return <><Header/><main><Hero/><Intro/><Products/><Philosophy/><Science/><Story/><FAQ/><Contact/></main><Footer/></>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);