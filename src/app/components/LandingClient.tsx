'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { VideoPlayer } from '@/app/components/VideoPlayer';
import { Volume2, VolumeX, BookOpen, Library, ScrollText, Headphones, Users, ChevronRight } from 'lucide-react';
import { useGitaLocale } from '@/hooks/useGitaLocale';
import { TodayPractice } from '@/app/components/TodayPractice';
import '@/styles/components/landing.scss';

interface LandingClientProps {
    chapters: any[];
}

export function LandingClient({ chapters }: LandingClientProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const { t, path } = useGitaLocale();
    const [isMuted, setIsMuted] = useState(true);
    const [v, setV] = useState(0);

    useEffect(() => {
        setV(Date.now());
    }, []);

    const toggleSound = () => {
        if (!videoRef.current) return;

        if (isMuted) {
            videoRef.current.muted = false;
            videoRef.current.volume = 0.7; // 70% volume
            setIsMuted(false);
        } else {
            videoRef.current.muted = true;
            setIsMuted(true);
        }
    };

    return (
        <main className="landing">
            {/* Hero - LEFT aligned */}
            <section className="landing-hero">
                <VideoPlayer
                    ref={videoRef}
                    src="/assets/video/bg.mp4"
                    className="landing-hero__video"
                />
                <div className="landing-hero__container">
                    <div className="landing-hero__content">
                        <h1>{t('home.title')}</h1>
                        <p>{t('home.kicker')}<br />{t('home.lead')}</p>
                        <div className="landing-hero__btns">
                            <Link href={path('/chapter/1')} className="btn btn--white">{t('home.read')}</Link>
                            <Link href={path('/explore')} className="btn btn--outline">{t('home.explore')}</Link>
                            <button
                                className="landing-hero__sound-btn"
                                onClick={toggleSound}
                                aria-label={t(isMuted ? 'home.soundOn' : 'home.soundOff')}
                            >
                                {isMuted ? (
                                    <VolumeX width={24} height={24} />
                                ) : (
                                    <Volume2 width={24} height={24} />
                                )}
                            </button>
                        </div>
                    </div>

                </div>
            </section>

            <TodayPractice />

            {/* Companion */}
            <section className="landing-companion">
                <h2>{t('home.companion')}</h2>
                <p className="landing-companion__sub">{t('home.companionLead')}</p>

                <div className="landing-companion__grid">
                    <div className="landing-companion__large">
                        <BookOpen className="landing-companion__icon" />
                        <h3>{t('home.text')}</h3>
                        <p>{t('home.textLead')}</p>
                        <div className="landing-companion__tags">
                            <span>{t('home.tagSanskrit')}</span>
                            <span>{t('home.tagLanguage')}</span>
                            <span>{t('home.tagAudio')}</span>
                        </div>
                    </div>

                    <div className="landing-companion__small">
                        <img src="/assets/images/image-krishan.jpg" alt={t('home.krishna')} />
                    </div>

                    {/* <div className="landing-companion__small"><span>🎧</span><h4>Learn & Recite</h4><p>Sanskrit audio for every verse</p></div>
                    <div className="landing-companion__small"><span>💡</span><h4>Explore Deeply</h4><p>Commentary</p></div>
                    <div className="landing-companion__small"><span>📱</span><h4>Anytime</h4><p>All devices</p></div> */}


                </div>
            </section>

            {/* Stats with icons */}
            <section className="landing-stats">
                <div className="landing-stats__item">
                    <div className="landing-stats__icon"><Library /></div>
                    <div className="landing-stats__num">18</div>
                    <div className="landing-stats__label">{t('home.statChapters')}</div>
                </div>
                <div className="landing-stats__item">
                    <div className="landing-stats__icon"><ScrollText /></div>
                    <div className="landing-stats__num">700+</div>
                    <div className="landing-stats__label">{t('home.statVerses')}</div>
                </div>
                <div className="landing-stats__item">
                    <div className="landing-stats__icon"><Headphones /></div>
                    <div className="landing-stats__num">2+</div>
                    <div className="landing-stats__label">{t('home.statHours')}</div>
                </div>
                <div className="landing-stats__item">
                    <div className="landing-stats__icon"><Users /></div>
                    <div className="landing-stats__num">5000+</div>
                    <div className="landing-stats__label">{t('home.statReaders')}</div>
                </div>
            </section>

            {/* Journey - SOLID colored blocks */}
            <section className="landing-journey">
                <h2>{t('home.journey')}</h2>
                <p>{t('home.journeyLead')}</p>

                <div className="landing-journey__items">
                    <div className="landing-journey__card">
                        <div className="landing-journey__card-image">
                            <img src={`/assets/images/chapter_bg_${chapters[0].number}.jpg${v ? `?v=${v}` : ''}`} alt={chapters[0].title} />
                            <div className="landing-journey__verse-badge">{t('chapter.verses', { total: chapters[0].verseCount })}</div>
                        </div>
                        <div className="landing-journey__card-content">
                            <span className="landing-journey__category">{t('home.foundation')}</span>
                            <h3 className="landing-journey__title">{chapters[0].title}</h3>
                            <p className="landing-journey__description" lang="sa">{chapters[0].subtitle}</p>
                            <Link href={path('/chapter/1')} className="landing-journey__start-btn">
                                {t('home.start')}
                                <ChevronRight width={16} height={16} />
                            </Link>
                        </div>
                    </div>

                    <div className="landing-journey__card">

                        <div className="landing-journey__card-content">
                            <span className="landing-journey__category">{t('home.philosophy')}</span>
                            <h3 className="landing-journey__title">{chapters[1].title}</h3>
                            <p className="landing-journey__description" lang="sa">{chapters[1].subtitle}</p>
                            <Link href={path('/chapter/2')} className="landing-journey__start-btn">
                                {t('home.start')}
                                <ChevronRight width={16} height={16} />
                            </Link>
                        </div>
                        <div className="landing-journey__card-image">
                            <img src={`/assets/images/chapter_bg_${chapters[1].number}.jpg${v ? `?v=${v}` : ''}`} alt={chapters[1].title} />
                            <div className="landing-journey__verse-badge">{t('chapter.verses', { total: chapters[1].verseCount })}</div>
                        </div>
                    </div>

                    <div className="landing-journey__card">
                        <div className="landing-journey__card-image">
                            <img src={`/assets/images/chapter_bg_${chapters[2].number}.jpg${v ? `?v=${v}` : ''}`} alt={chapters[2].title} />
                            <div className="landing-journey__verse-badge">{t('chapter.verses', { total: chapters[2].verseCount })}</div>
                        </div>
                        <div className="landing-journey__card-content">
                            <span className="landing-journey__category">{t('home.practice')}</span>
                            <h3 className="landing-journey__title">{chapters[2].title}</h3>
                            <p className="landing-journey__description" lang="sa">{chapters[2].subtitle}</p>
                            <Link href={path('/chapter/3')} className="landing-journey__start-btn">
                                {t('home.start')}
                                <ChevronRight width={16} height={16} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* All Chapters - bordered grid */}
            <section className="landing-all">
                <h2>{t('home.all')}</h2>
                <div className="landing-all__grid">
                    {chapters.slice(3).map(ch => (
                        <Link key={ch.number} href={path(`/chapter/${ch.number}`)} className="landing-all__cell">
                            <span className="landing-all__num">{ch.number}</span>
                            <h4>{ch.title}</h4>
                            <p>{t('chapter.verses', { total: ch.verseCount })}</p>
                        </Link>
                    ))}
                </div>
                <Link href={path('/explore')} className="btn btn--secondary">{t('home.viewAll')}</Link>
            </section>

            {/* CTA */}
            <section className="landing-cta">
                <h2>{t('home.cta')}</h2>
                <p>{t('home.ctaLead')}</p>
                <div>
                    <Link href={path('/chapter/1')} className="btn btn--white">{t('home.start')}</Link>
                    <Link href={path('/explore')} className="btn btn--outline-white">{t('home.explore')}</Link>
                </div>
            </section>

            {/* Song */}
            <section className="landing-song">
                <h2>{t('home.song')}</h2>
                <p>{t('home.songLead')}</p>
            </section>
        </main>
    );
}
