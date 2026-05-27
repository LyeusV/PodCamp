'use client';

import React from 'react';
import { useLocale } from '@/hooks/useLocale';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { 
  HeartIcon, 
  UploadIcon, 
  MusicNoteIcon, 
  CheckCircleIcon,
  SparklesIcon,
  InstagramIcon,
  GmailIcon
} from '@/components/ui/Icons/icons';
import styles from './page.module.css';

export default function Home() {
  const { t, mounted } = useLocale();

  if (!mounted) return null;

  const techStack = [
    { name: 'Next.js 16', type: 'Frontend', desc: 'Modern App Router, React 19' },
    { name: 'TypeScript', type: 'Language', desc: 'Tip güvenli, sağlam mimari' },
    { name: '.NET 9', type: 'Backend', desc: 'ASP.NET Core Web API, EF Core' },
    { name: 'PostgreSQL 16', type: 'Database', desc: 'İlişkisel veri yönetimi' },
    { name: 'MinIO', type: 'Storage', desc: 'S3 uyumlu yüksek hızlı medya depolama' },
    { name: 'Docker', type: 'DevOps', desc: 'Kapsayıcı tabanlı kolay dağıtım' }
  ];

  const teamMembers = [
    { name: 'Damla Karademir', role: 'Proje Yöneticisi / Podcast Yayıncısı', avatar: 'DK', bio: 'Projenin fikri, koordine edilmesi ve yürütülmesi. Tasarım ve reklam süreci', link:"https://www.linkedin.com/in/agorasylwia/" },
    { name: 'Gizem Işık', role: 'Podcast Yayıncısı', avatar: 'GI', bio: 'İçerik üretimi ve sosyal medya yönetimi' },
    { name: 'Ömer Faruk Çağdaş', role: 'Full Stack Developer', avatar: 'OF', bio: 'Web geliştirme ve yayımlama', link:"https://linkedin.com/in/lyeusv" }
  ];

  return (
    <>
      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <Badge variant="primary" className={styles.heroBadge}>
              <SparklesIcon /> {t('app.tagline')}
            </Badge>
            <h1 className={styles.heroTitle}>
              {t('home.welcome')} <span className={styles.gradientText}>🎙</span>
            </h1>
            <p className={styles.heroDescription}>
              {t('home.welcomeDesc')}
            </p>
            <div className={styles.heroCta}>
              <a href="/explore" className={styles.ctaPrimary}>
                {t('nav.explore')}
              </a>
              <a href="/register" className={styles.ctaSecondary}>
                {t('nav.register')}
              </a>
            </div>
          </div>
          <div className={styles.heroGlow} />
        </section>

        {/* About Section */}
        <section className={styles.aboutSection}>
          <div className={styles.container}>
            <Card variant="glass" className={styles.aboutGlassCard}>
              <div className={styles.aboutHeader}>
                <h2 className={styles.sectionTitle}>{t('home.aboutTitle')}</h2>
              </div>
              <p className={styles.aboutText}>{t('home.aboutDesc')}</p>
            </Card>
          </div>
        </section>

        {/* Features Section */}
        <section className={styles.featuresSection}>
          <div className={styles.container}>
            <div className={styles.sectionHeaderCentered}>
              <span className={styles.subTitle}>Keşfet</span>
              <h2 className={styles.sectionTitle}>{t('home.featuresTitle')}</h2>
            </div>
            <div className={styles.featuresGrid}>
              <Card hoverable className={styles.featureCard}>
                <div className={`${styles.featureIcon} ${styles.socialIcon}`}><HeartIcon /></div>
                <h3 className={styles.featureTitle}>{t('home.feature1Title')}</h3>
                <p className={styles.featureDesc}>{t('home.feature1Desc')}</p>
              </Card>

              <Card hoverable className={styles.featureCard}>
                <div className={`${styles.featureIcon} ${styles.uploadIcon}`}><UploadIcon /></div>
                <h3 className={styles.featureTitle}>{t('home.feature2Title')}</h3>
                <p className={styles.featureDesc}>{t('home.feature2Desc')}</p>
              </Card>

              <Card hoverable className={styles.featureCard}>
                <div className={`${styles.featureIcon} ${styles.playerIcon}`}><MusicNoteIcon /></div>
                <h3 className={styles.featureTitle}>{t('home.feature3Title')}</h3>
                <p className={styles.featureDesc}>{t('home.feature3Desc')}</p>
              </Card>
            </div>
          </div>
        </section>

        {/* Tech Stack Section */}
        {/* <section className={styles.techSection}>
          <div className={styles.container}>
            <div className={styles.sectionHeaderCentered}>
              <span className={styles.subTitle}>Altyapı</span>
              <h2 className={styles.sectionTitle}>{t('home.techTitle')}</h2>
            </div>
            <div className={styles.techGrid}>
              {techStack.map((tech, idx) => (
                <Card key={idx} hoverable className={styles.techCard}>
                  <div className={styles.techCheck}><CheckCircleIcon /></div>
                  <div className={styles.techInfo}>
                    <span className={styles.techType}>{tech.type}</span>
                    <h3 className={styles.techName}>{tech.name}</h3>
                    <p className={styles.techDesc}>{tech.desc}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section> */}

        {/* Campus Radio Coming Soon */}
        <section className={styles.comingSoonSection}>
          <div className={styles.container}>
            <Card variant="glass" className={styles.comingSoonCard}>
              <div className={styles.comingSoonContent}>
                <span className={styles.comingSoonBadge}>📻 Coming Soon</span>
                <h2 className={styles.comingSoonTitle}>Kampüs Radyosu</h2>
                <p className={styles.comingSoonDesc}>
                  Canlı yayın, planlı yayın akışı ve kampüs genelinde sesini duyurma imkanı.
                  Kampüs Radyosu çok yakında PodCamp'te!
                </p>
                <div className={styles.comingSoonDots}>
                  <span /><span /><span />
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Team Section */}
        <section className={styles.teamSection}>
          <div className={styles.container}>
            <div className={styles.sectionHeaderCentered}>
              <span className={styles.subTitle}>Ekibimiz</span>
              <h2 className={styles.sectionTitle}>{t('home.teamTitle')}</h2>
              <p className={styles.teamSubTitle}>{t('home.teamDesc')}</p>
            </div>
            <div className={styles.teamGrid}>
              {teamMembers.map((member, idx) => (
                <Card key={idx} hoverable className={styles.teamCard} style={{ cursor: member.link ? 'pointer' : 'default' }} onClick={() => member.link && window.open(member.link, '_blank')}>
                  <div className={styles.avatarCircle}>
                    {member.avatar}
                  </div>
                  <h3 className={styles.memberName}>{member.name}</h3>
                  <span className={styles.memberRole}>{member.role}</span>
                  <p className={styles.memberBio}>{member.bio}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Slogan & Final CTA Section */}
        <section className={styles.sloganSection}>
          <div className={styles.container}>
            <Card variant="glass" className={styles.sloganGlassCard}>
              <h2 className={styles.sloganText}>{t('home.slogan')}</h2>
              <div className={styles.sloganCta}>
                <a href="/explore" className={styles.ctaPrimary}>
                  {t('nav.explore')}
                </a>
              </div>
            </Card>
          </div>
        </section>

        <section className={styles.contactSection}>
          <div className={styles.sectionHeaderCentered}>
              <span className={styles.subTitle}>İletişim</span>
              <h2 className={styles.sectionTitle}>{t('home.contact')}</h2>
              <p className={styles.ContactSubTitle}>{t('home.contactSubTitle')}</p>
            </div>

            <div className={styles.container}>
            <div className={styles.ContactGrid}> 
              
              <Card hoverable className={styles.ContactCard} onClick={() => window.open("mailto:podcamp.app@gmail.com", '_blank')} style={{ cursor: 'pointer' }}>
              <div className={`${styles.featureIcon} ${styles.contactIcon}`}>
                <GmailIcon />
              </div>
                <span className={styles.memberRole}>podcamp.app@gmail.com</span>
              </Card>


              <Card hoverable className={styles.ContactCard} onClick={() => window.open("https://www.instagram.com/podcamp.app/", '_blank')} style={{ cursor: 'pointer' }}>
              <div className={`${styles.featureIcon} ${styles.contactIcon}`}>
                <InstagramIcon />
              </div>
                <span className={styles.memberRole}>podcamp.app</span>
              </Card>


            </div>
          </div>
        </section>



      </main>
    </>
  );
}
