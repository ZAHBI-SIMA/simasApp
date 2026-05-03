<template>
  <div class="home">

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 1. HERO                                                                -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section class="hero">
      <!-- Formes géométriques de fond -->
      <div class="hero-bg" aria-hidden="true">
        <div class="hero-shape hero-shape--1"></div>
        <div class="hero-shape hero-shape--2"></div>
        <div class="hero-shape hero-shape--3"></div>
        <svg class="hero-dots" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="rgba(255,255,255,0.1)"/>
          </pattern>
          <rect width="400" height="400" fill="url(#dots)"/>
        </svg>
      </div>

      <!-- Image médicale collée en haut à droite + masque dégradé -->
      <div class="hero-img-wrapper" aria-hidden="true">
        <img :src="heroHospitalImg" alt="" class="hero-img" />
      </div>

      <div class="hero-inner">
        <!-- Texte -->
        <div class="hero-content">
          <div class="hero-badge ha-badge">
            <span class="badge-dot" aria-hidden="true"></span>
            SIM ASSURANCES Côte d'Ivoire · Agréé CIMA
          </div>

          <h1 class="hero-title ha-title">
            Votre Sécurité,<br />
            <span class="hero-title-accent">Notre Engagement</span>
          </h1>

          <p class="hero-desc ha-desc">
            Des solutions d'assurance adaptées à chaque étape de votre vie.
            Protégez votre santé, votre famille et vos biens avec la compagnie
            de référence en Côte d'Ivoire.
          </p>

          <div class="hero-actions ha-actions">
            <a ref="devisBtn" href="#produits" class="btn-gold btn-pulse">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12h6m-3-3v6M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>
              Obtenir un devis
            </a>
            <a href="#services" class="btn-white-outline">
              Découvrir nos services
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
          </div>

          <!-- Trust indicators sous les CTA -->
          <div class="hero-trust ha-trust">
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#10B981" stroke="none"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
              Souscription 100% en ligne
            </div>
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#10B981" stroke="none"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
              Couverture immédiate
            </div>
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#10B981" stroke="none"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
              Paiement sécurisé Mobile Money
            </div>
          </div>
        </div>

        <!-- Visuel droit -->
        <div class="hero-visual" aria-hidden="true">

          <!-- Carte flottante principale -->
          <div class="hero-card-main ha-card">
            <div class="hero-card-header">
              <div class="hc-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <p class="hc-label">Protection active</p>
                <p class="hc-sub">RelaxSanté Premium</p>
              </div>
              <span class="hc-status">Actif</span>
            </div>
            <div class="hc-body">
              <div class="hc-stat">
                <span class="hc-stat-value">15 000+</span>
                <span class="hc-stat-label">Assurés</span>
              </div>
              <div class="hc-stat-sep"></div>
              <div class="hc-stat">
                <span class="hc-stat-value">98%</span>
                <span class="hc-stat-label">Satisfaction</span>
              </div>
              <div class="hc-stat-sep"></div>
              <div class="hc-stat">
                <span class="hc-stat-value">20 ans</span>
                <span class="hc-stat-label">Expérience</span>
              </div>
            </div>
          </div>

          <!-- Mini cartes flottantes -->
          <div class="hero-float hero-float--tl ha-float1">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            <div>
              <p class="float-label">Sinistres traités</p>
              <p class="float-val">2 400+</p>
            </div>
          </div>
          <div class="hero-float hero-float--br ha-float2">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>
            <div>
              <p class="float-label">Note clients</p>
              <p class="float-val">4.8 / 5</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Vague de bas de hero -->
      <div class="hero-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="#F1F5F9"/>
        </svg>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 2. PARTENAIRES / CERTIFICATIONS                                        -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section class="trust-strip reveal">
      <div class="trust-strip-inner">
        <div class="trust-logos">
          <div class="trust-logo-item">
            <img src="@/assets/logos/cima.png" alt="CIMA" class="trust-logo-img trust-logo-img--real" />
            <span>CIMA</span>
          </div>
          <div class="trust-sep"></div>
          <div class="trust-logo-item">
            <img src="@/assets/logos/fanaf.png" alt="FANAF" class="trust-logo-img trust-logo-img--real" />
            <span>FANAF</span>
          </div>
          <div class="trust-sep"></div>
          <div class="trust-logo-item">
            <img src="@/assets/logos/asaci.png" alt="ASACI" class="trust-logo-img trust-logo-img--real" />
            <span>ASACI</span>
          </div>
          <div class="trust-sep"></div>
          <div class="trust-logo-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#004B9C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/><line x1="5" y1="15" x2="9" y2="15"/><line x1="11" y1="15" x2="13" y2="15"/></svg>
            <span>Paiement <span class="trust-dots">par</span> Mobile Money</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 3. NOS DOMAINES DE PROTECTION                                          -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section id="services" class="services-section">
      <div class="services-layout">

        <!-- ── Colonne gauche : navigation onglets ───────────────────────── -->
        <div class="services-nav">
          <div class="services-nav-header reveal reveal--left">
            <p class="svc-label">Nos domaines d'expertise</p>
            <h2 class="svc-heading">Des solutions<br />pour chaque<br />moment de vie</h2>
            <p class="svc-subhead">6 familles de protection, une seule compagnie de confiance.</p>
          </div>

          <div class="svc-tabs" role="tablist" aria-label="Domaines d'assurance">
            <button
              v-for="(svc, i) in services"
              :key="svc.slug"
              class="svc-tab"
              :class="{ 'svc-tab--active': activeSvc === svc.slug }"
              :style="activeSvc === svc.slug ? { '--tc': svc.color, '--delay': `${i * 80}ms` } : { '--delay': `${i * 80}ms` }"
              @click="activeSvc = svc.slug"
              type="button"
              role="tab"
              :aria-selected="activeSvc === svc.slug"
            >
              <span class="svc-tab-dot" :style="{ background: svc.color }"></span>
              <span class="svc-tab-icon" :style="{ color: svc.color }" v-html="svc.icon"></span>
              <span class="svc-tab-info">
                <span class="svc-tab-name">{{ svc.name }}</span>
                <span class="svc-tab-line">{{ svc.tagline }}</span>
              </span>
              <svg class="svc-tab-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>

        <!-- ── Colonne droite : panneau de détail ────────────────────────── -->
        <div class="services-panel-wrap">
          <Transition name="svc-slide" mode="out-in">
            <div :key="activeSvcData.slug" class="services-panel" role="tabpanel">

              <!-- Numéro décoratif de fond -->
              <div class="panel-num" :style="{ color: activeSvcData.color }" aria-hidden="true">
                {{ activeSvcData.num }}
              </div>

              <!-- Icône -->
              <div class="panel-icon-wrap" :style="{ background: activeSvcData.color + '18', color: activeSvcData.color }">
                <span v-html="activeSvcData.bigIcon"></span>
              </div>

              <!-- Tag catégorie -->
              <div class="panel-tag" :style="{ color: activeSvcData.color, background: activeSvcData.color + '14' }">
                {{ activeSvcData.name }}
              </div>

              <!-- Titre accrocheur -->
              <h3 class="panel-headline">{{ activeSvcData.headline }}</h3>

              <!-- Description -->
              <p class="panel-desc">{{ activeSvcData.desc }}</p>

              <!-- Garanties clés -->
              <ul class="panel-features" aria-label="Garanties incluses">
                <li v-for="f in activeSvcData.features" :key="f" class="panel-feat">
                  <span class="panel-feat-check" :style="{ background: activeSvcData.color }">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  {{ f }}
                </li>
              </ul>

              <!-- CTA -->
              <a href="#produits" class="panel-cta" :style="{ background: activeSvcData.color }">
                Découvrir nos offres
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
              </a>

            </div>
          </Transition>
        </div>

      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 4. ABOUT / POURQUOI NOUS CHOISIR                                       -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section id="about" class="about-section">
      <div class="about-inner">
        <!-- Gauche : visuel -->
        <div class="about-visual reveal reveal--left">
          <div class="about-img-bg">
            <img :src="'/about-person.jpeg'" alt="Conseiller SIM Assurances" class="about-person-img" />

            <!-- Badge stats flottant -->
            <div class="about-badge">
              <span class="about-badge-num">20<span>+</span></span>
              <span class="about-badge-label">Années d'expérience</span>
            </div>
          </div>
        </div>

        <!-- Droite : contenu -->
        <div class="about-content reveal reveal--right">
          <div class="section-label">Qui sommes-nous ?</div>
          <h2 class="section-title about-title">
            Votre partenaire de confiance<br />
            <span class="title-accent">depuis plus de 20 ans</span>
          </h2>
          <p class="about-desc">
            SIM ASSURANCES est une compagnie d'assurance ivoirienne agréée par la CIMA, spécialisée dans les
            assurances santé, accident, vie et biens. Depuis notre création, nous accompagnons des milliers de
            familles et d'entreprises avec des solutions adaptées à leurs besoins réels.
          </p>

          <ul class="about-features">
            <li v-for="feat in aboutFeatures" :key="feat" class="about-feature">
              <span class="feat-check" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </span>
              {{ feat }}
            </li>
          </ul>

          <div class="about-actions">
            <a href="#produits" class="btn-primary-solid">Nos produits</a>
            <a href="#contact" class="btn-link">
              Nous contacter
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 5. STATISTIQUES                                                        -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section class="stats-section">
      <div class="stats-bg" aria-hidden="true">
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,60 C240,120 480,0 720,60 C960,120 1200,0 1440,60 L1440,200 L0,200 Z" fill="rgba(255,255,255,0.03)"/>
        </svg>
      </div>
      <div class="stats-inner">
        <div v-for="(stat, i) in stats" :key="stat.label" class="stat-card reveal" :style="{ '--delay': `${i * 120}ms` }">
          <div class="stat-icon" v-html="stat.icon"></div>
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 6. COMMENT ÇA MARCHE                                                  -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section class="steps-section">
      <div class="section-inner">
        <div class="section-label reveal">Simple & rapide</div>
        <h2 class="section-title reveal" style="--delay:80ms">Comment souscrire<br /><span class="title-accent">en 4 étapes ?</span></h2>

        <div class="steps-grid">
          <div v-for="(step, i) in steps" :key="step.title" class="step-card reveal" :style="{ '--delay': `${i * 130}ms` }">
            <div class="step-top">
              <div class="step-num">{{ String(i + 1).padStart(2, '0') }}</div>
              <div class="step-icon-wrap" v-html="step.icon"></div>
            </div>
            <h3 class="step-title">{{ step.title }}</h3>
            <p class="step-desc">{{ step.desc }}</p>
            <!-- Flèche connecteur (sauf dernier) -->
            <div v-if="i < steps.length - 1" class="step-arrow" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 7. NOS PRODUITS (API)                                                  -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section id="produits" class="products-section">
      <div class="section-inner">
        <div class="section-label reveal">Nos formules</div>
        <h2 class="section-title reveal" style="--delay:80ms">Choisissez votre<br /><span class="title-accent">couverture idéale</span></h2>
        <p class="section-subtitle reveal" style="--delay:160ms">
          Des offres flexibles adaptées à chaque profil et chaque budget.
        </p>

        <!-- Loading skeletons -->
        <div v-if="loading" class="products-grid">
          <div v-for="i in 3" :key="i" class="product-card product-card--skeleton" />
        </div>

        <!-- Error -->
        <div v-else-if="error" class="products-error">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <p>{{ error }}</p>
          <button class="btn-primary-solid" @click="loadProducts">Réessayer</button>
        </div>

        <!-- Products grid -->
        <div v-else class="products-grid">
          <RouterLink
            v-for="(product, i) in products"
            :key="product.slug"
            :to="`/produits/${product.slug}`"
            class="product-card reveal"
            :style="{ '--accent': product.accentColor, '--delay': `${i * 100}ms` }"
          >
            <!-- ── Bannière ─────────────────────────────────────── -->
            <div class="product-banner">
              <!-- Image réelle si définie et chargée correctement -->
              <img
                v-if="product.bannerImage && !failedImages.has(product.slug)"
                :src="product.bannerImage"
                :alt="product.name"
                class="product-banner-img"
                @error="failedImages.add(product.slug)"
              />
              <!-- Fallback gradient couleur accent -->
              <div
                v-if="!product.bannerImage || failedImages.has(product.slug)"
                class="product-banner-fallback"
                :style="{
                  background: `linear-gradient(135deg, ${product.accentColor}cc 0%, ${product.accentColor} 100%)`
                }"
              >
                <span class="product-banner-emoji">{{ productIcon(product.slug) }}</span>
              </div>
              <!-- Overlay dégradé bas → corps de carte -->
              <div class="product-banner-overlay"></div>
              <!-- Pastille icône flottante en bas de bannière -->
              <div class="product-banner-badge" :style="{ background: product.accentColor }">
                <span class="product-banner-badge-icon">{{ productIcon(product.slug) }}</span>
              </div>
            </div>

            <!-- ── Corps ──────────────────────────────────────────── -->
            <div class="product-body">
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-desc">{{ product.description }}</p>
              <div class="product-formulas">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                {{ product.formulas.length }} formule{{ product.formulas.length > 1 ? 's' : '' }}
              </div>
            </div>

            <!-- ── Footer ─────────────────────────────────────────── -->
            <div class="product-footer">
              <span class="product-cta-text">Voir les offres</span>
              <span class="product-cta-arrow" :style="{ color: product.accentColor }">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 8. TÉMOIGNAGES                                                         -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section class="testimonials-section">
      <div class="section-inner">
        <div class="section-label reveal">Ce que disent nos clients</div>
        <h2 class="section-title reveal" style="--delay:80ms">Ils nous font<br /><span class="title-accent">confiance</span></h2>

        <div class="testimonials-grid">
          <div v-for="(t, i) in testimonials" :key="t.name" class="testimonial-card reveal" :style="{ '--delay': `${i * 120}ms` }">
            <!-- Étoiles -->
            <div class="t-stars" :aria-label="`Note : ${t.stars}/5`">
              <svg v-for="s in 5" :key="s" width="18" height="18" viewBox="0 0 24 24" fill="#EAB308" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
            <!-- Guillemet -->
            <div class="t-quote-icon" aria-hidden="true">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="#004B9C" opacity="0.1"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/></svg>
            </div>
            <p class="t-text">{{ t.text }}</p>
            <div class="t-author">
              <div class="t-avatar" :style="{ background: t.avatarColor }">{{ t.initials }}</div>
              <div>
                <p class="t-name">{{ t.name }}</p>
                <p class="t-role">{{ t.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 9. AVANTAGES                                                           -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section class="advantages-section">
      <div class="section-inner">
        <div class="adv-header reveal">
          <div>
            <div class="section-label">Nos engagements</div>
            <h2 class="section-title adv-title">Pourquoi choisir<br /><span class="title-accent">SIM ASSURANCES ?</span></h2>
          </div>
          <a href="#produits" class="btn-primary-solid adv-cta">Commencer maintenant</a>
        </div>
        <div class="advantages-grid">
          <div v-for="(adv, i) in advantages" :key="adv.title" class="adv-card reveal" :style="{ '--delay': `${i * 90}ms` }">
            <div class="adv-icon" v-html="adv.icon"></div>
            <h3 class="adv-title-text">{{ adv.title }}</h3>
            <p class="adv-desc">{{ adv.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- 10. CTA FINAL                                                          -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <section id="contact" class="cta-section">
      <div class="cta-bg" aria-hidden="true">
        <div class="cta-shape cta-shape--1"></div>
        <div class="cta-shape cta-shape--2"></div>
      </div>
      <div class="cta-inner reveal">
        <div class="cta-icon" aria-hidden="true">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
        <h2 class="cta-title">Prêt à vous protéger ?</h2>
        <p class="cta-subtitle">
          Rejoignez plus de 15 000 assurés qui font confiance à SIM ASSURANCES.<br />
          Souscrivez en moins de 5 minutes, directement depuis votre téléphone.
        </p>
        <div class="cta-actions">
          <a href="#produits" class="btn-gold cta-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12h6m-3-3v6M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>
            Je commence ma souscription
          </a>
          <a href="tel:+22527225519555" class="btn-white-outline cta-btn btn-pulse-outline">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13 19.79 19.79 0 0 1 1.61 4.4 2 2 0 0 1 3.6 2.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.09 6.09l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            Nous appeler
          </a>
        </div>

        <!-- Info rapide -->
        <div class="cta-info-strip">
          <div class="cta-info-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Réponse sous 24h
          </div>
          <div class="cta-info-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Données sécurisées
          </div>
          <div class="cta-info-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            Sans engagement
          </div>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { productsService, type Product } from '@/services/products.service';
import heroHospitalImg from '@/assets/hero-hospital.webp';

// ── Ref bouton devis ───────────────────────────────────────────────────────
const devisBtn = ref<HTMLElement | null>(null);

// ── Produits (API) ─────────────────────────────────────────────────────────
const products = ref<Product[]>([]);
const loading = ref(true);
const error = ref('');
const failedImages = reactive(new Set<string>());

const productIcon = (slug: string): string => {
  const icons: Record<string, string> = {
    'individuel-accident': '🦺',
    'deces': '🕊️',
    'secupro': '💼',
    'home': '🏠',
    'relax-sante': '🩺',
    'voyage': '✈️',
  };
  return icons[slug] ?? '🛡️';
};

// Observer partagé — réutilisé après le chargement async des produits
let scrollObserver: IntersectionObserver | null = null;

function observeRevealElements() {
  if (!scrollObserver) return;
  document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)').forEach((el) => {
    scrollObserver!.observe(el);
  });
}

async function loadProducts() {
  loading.value = true;
  error.value = '';
  try {
    const res = await productsService.list();
    products.value = res.data;
    // Les cartes produits viennent d'être rendues : on les observe
    await nextTick();
    observeRevealElements();
  } catch (e: any) {
    error.value = e.message || 'Impossible de charger les produits';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const delay = parseInt(el.style.getPropertyValue('--delay')) || 0;
          setTimeout(() => el.classList.add('is-visible'), delay);
          scrollObserver!.unobserve(el);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
  );

  // Observer les éléments statiques (hors v-for async)
  setTimeout(observeRevealElements, 50);

  loadProducts();

  // Secousse du bouton "Obtenir un devis" au premier scroll
  let shaken = false;
  function onFirstScroll() {
    if (shaken || !devisBtn.value) return;
    shaken = true;
    devisBtn.value.classList.add('btn-shake');
    devisBtn.value.addEventListener('animationend', () => {
      devisBtn.value?.classList.remove('btn-shake');
    }, { once: true });
  }
  window.addEventListener('scroll', onFirstScroll, { passive: true });
  // Stocké pour nettoyage
  (window as any).__devisScrollHandler = onFirstScroll;
});

onUnmounted(() => {
  const h = (window as any).__devisScrollHandler;
  if (h) window.removeEventListener('scroll', h);
});

// ── Données statiques ──────────────────────────────────────────────────────
// ── Section Services ───────────────────────────────────────────────────────
const activeSvc = ref('sante');

const services = [
  {
    slug: 'sante',
    num: '01',
    name: 'Assurance Santé',
    tagline: 'Famille & hospitalisation',
    headline: 'Votre santé, notre priorité absolue',
    desc: 'Une couverture médicale complète pour toute la famille. Hospitalisations, consultations, médicaments, soins dentaires et optiques — pris en charge dans notre réseau de 500+ prestataires agréés en Côte d\'Ivoire.',
    features: ['Hospitalisation & chirurgie', 'Consultations & médicaments', 'Soins dentaires & optiques', 'Maternité & pédiatrie'],
    color: '#10B981',
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    bigIcon: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
  },
  {
    slug: 'accident',
    num: '02',
    name: 'Accident de Vie',
    tagline: 'Invalidité & incapacité',
    headline: 'Protégé contre l\'imprévu, à chaque instant',
    desc: 'Les accidents du quotidien peuvent changer une vie. Notre assurance couvre les frais médicaux, l\'invalidité temporaire ou permanente, et vous garantit un revenu de substitution pendant votre convalescence.',
    features: ['Frais médicaux post-accident', 'Invalidité temporaire & permanente', 'Capital décès accidentel', 'Assistance et rapatriement'],
    color: '#51AEE2',
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    bigIcon: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  },
  {
    slug: 'deces',
    num: '03',
    name: 'Assurance Décès',
    tagline: 'Prévoyance & transmission',
    headline: 'Garantissez l\'avenir de ceux que vous aimez',
    desc: 'Un décès ne doit pas fragiliser financièrement votre famille. Notre assurance vie verse un capital à vos bénéficiaires désignés, pour leur permettre de traverser cette épreuve sans souci financier.',
    features: ['Capital décès versé aux bénéficiaires', 'Rente éducation pour les enfants', 'Couverture décès accidentel', 'Prise en charge des frais obsèques'],
    color: '#8B5CF6',
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    bigIcon: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  },
  {
    slug: 'habitation',
    num: '04',
    name: 'Multirisque Habitation',
    tagline: 'Domicile & biens mobiliers',
    headline: 'Votre foyer, protégé contre tous les risques',
    desc: 'Incendie, vol, dégâts des eaux, catastrophes naturelles… Notre multirisque habitation protège votre domicile et vos biens contre tous les imprévus, en location comme en propriété.',
    features: ['Incendie & explosion', 'Vol & vandalisme', 'Dégâts des eaux', 'Responsabilité civile locative'],
    color: '#EF4444',
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    bigIcon: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  },
  {
    slug: 'voyage',
    num: '05',
    name: 'Assurance Voyage',
    tagline: 'Couverture internationale',
    headline: 'Voyagez l\'esprit libre, partout dans le monde',
    desc: 'Annulation de vol, perte de bagages, urgence médicale à l\'étranger, rapatriement… Nous vous couvrons sur tous les continents pour que chaque voyage reste une expérience sereine.',
    features: ['Annulation & interruption de voyage', 'Perte & retard de bagages', 'Assistance médicale à l\'étranger', 'Rapatriement d\'urgence'],
    color: '#3B82F6',
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
    bigIcon: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
  },
  {
    slug: 'entreprise',
    num: '06',
    name: 'Assurance Entreprise',
    tagline: 'Pro & collectivités',
    headline: 'Des solutions sur-mesure pour les professionnels',
    desc: 'PME, grandes entreprises, institutions : nous protégeons votre activité, votre personnel et votre responsabilité civile. Des contrats adaptés à votre secteur et à votre taille.',
    features: ['Responsabilité civile professionnelle', 'Assurance collective du personnel', 'Multirisque bureau & locaux', 'Assurance flotte automobile'],
    color: '#06B6D4',
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    bigIcon: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  },
];

const activeSvcData = computed(() => services.find(s => s.slug === activeSvc.value) ?? services[0]);

const aboutFeatures = [
  'Agréé CIMA et membre de la FANAF',
  'Réseau de plus de 500 prestataires médicaux en Côte d\'Ivoire',
  'Service client disponible 6j/7 de 8h à 18h',
  'Remboursements traités en moins de 72h',
  'Application mobile et espace client en ligne',
  'Contrats sans frais cachés ni surprise',
];

const stats = [
  {
    value: '15 000+',
    label: 'Assurés actifs',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  },
  {
    value: '20 ans',
    label: 'D\'expertise en assurance',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  },
  {
    value: '98%',
    label: 'Taux de satisfaction client',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>`,
  },
  {
    value: '2 400+',
    label: 'Sinistres pris en charge',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg>`,
  },
];

const steps = [
  {
    title: 'Choisissez votre produit',
    desc: 'Parcourez nos offres et sélectionnez la couverture qui correspond à votre profil et vos besoins.',
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#004B9C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  },
  {
    title: 'Remplissez le formulaire',
    desc: 'Renseignez vos informations personnelles en quelques minutes. Simple, clair, sans paperasse.',
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#004B9C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  },
  {
    title: 'Payez en ligne',
    desc: 'Réglez votre prime via Wave ou Orange Money, de manière sécurisée et instantanée.',
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#004B9C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
  },
  {
    title: 'Recevez votre contrat',
    desc: 'Votre attestation est générée instantanément et envoyée par email. Couverture immédiate.',
    icon: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#004B9C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  },
];

const testimonials = [
  {
    text: 'Grâce à SIM ASSURANCES, j\'ai pu soigner ma famille sans me ruiner. La prise en charge a été rapide et sans complications. Je recommande à tous !',
    name: 'Kouadio Jean-Marie',
    role: 'Gérant de commerce, Abidjan',
    stars: 5,
    initials: 'KJ',
    avatarColor: 'linear-gradient(135deg, #004B9C 0%, #51AEE2 100%)',
  },
  {
    text: 'Souscrire en ligne était vraiment simple. En 5 minutes j\'avais mon attestation par email. Le service client est très réactif et professionnel.',
    name: 'Aya Bamba',
    role: 'Enseignante, Yamoussoukro',
    stars: 5,
    initials: 'AB',
    avatarColor: 'linear-gradient(135deg, #10B981 0%, #047857 100%)',
  },
  {
    text: 'J\'ai eu un sinistre et tout a été géré rapidement. Les remboursements sont arrivés en moins de 3 jours. C\'est rassurant d\'avoir SIM à ses côtés.',
    name: 'Moussa Traoré',
    role: 'Chef d\'entreprise, Bouaké',
    stars: 5,
    initials: 'MT',
    avatarColor: 'linear-gradient(135deg, #51AEE2 0%, #3d9fd4 100%)',
  },
];

const advantages = [
  {
    title: 'Souscription 100% en ligne',
    desc: 'Obtenez votre couverture sans vous déplacer, depuis votre téléphone ou ordinateur, en toute simplicité.',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
  },
  {
    title: 'Paiement Mobile Money',
    desc: 'Réglez votre prime en toute sécurité via Wave CI, Orange Money ou MTN Mobile Money.',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
  },
  {
    title: 'Contrat immédiat',
    desc: "Votre attestation d'assurance est générée et disponible dès la confirmation du paiement.",
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  },
  {
    title: 'Accompagnement dédié',
    desc: 'Notre équipe de gestionnaires vous accompagne tout au long de vos démarches sinistres.',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  },
  {
    title: 'Réseau de soins étendu',
    desc: 'Plus de 500 prestataires médicaux agréés à travers toute la Côte d\'Ivoire.',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  },
  {
    title: 'Transparence totale',
    desc: 'Pas de frais cachés, pas de mauvaises surprises. Lisez votre contrat en toute clarté.',
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  },
];
</script>

<style scoped>
/* ════════════════════════════════════════════════════════════════════════════ */
/* VARIABLES & BASE                                                            */
/* ════════════════════════════════════════════════════════════════════════════ */
.home { overflow-x: hidden; }

.section-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 var(--space-6);
}

.section-label {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #51AEE2;
  margin-bottom: var(--space-3);
}

.section-title {
  font-size: clamp(1.75rem, 3.5vw, 2.5rem);
  font-weight: 800;
  color: #0F172A;
  line-height: 1.15;
  margin-bottom: var(--space-4);
}

.title-accent { color: #004B9C; }

.section-subtitle {
  font-size: var(--text-lg);
  color: #64748B;
  line-height: 1.7;
  max-width: 600px;
  margin: 0 auto var(--space-12);
  text-align: center;
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* BUTTONS                                                                     */
/* ════════════════════════════════════════════════════════════════════════════ */
.btn-gold {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #51AEE2;
  color: white;
  font-size: var(--text-sm);
  font-weight: 700;
  padding: 14px 28px;
  border-radius: var(--radius-lg);
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: all 200ms ease;
  letter-spacing: 0.01em;
}

.btn-gold:hover { background: #3d9fd4; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(81, 174, 226, 0.45); }

.btn-white-outline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  color: white;
  font-size: var(--text-sm);
  font-weight: 600;
  padding: 14px 24px;
  border-radius: var(--radius-lg);
  text-decoration: none;
  border: 2px solid rgba(255, 255, 255, 0.4);
  transition: all 200ms ease;
}

.btn-white-outline:hover { border-color: white; background: rgba(255, 255, 255, 0.1); }

.btn-primary-solid {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #004B9C;
  color: white;
  font-size: var(--text-sm);
  font-weight: 700;
  padding: 12px 28px;
  border-radius: var(--radius-lg);
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: all 200ms ease;
}

.btn-primary-solid:hover { background: #003580; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(0, 75, 156, 0.35); }

.btn-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #004B9C;
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
  transition: gap 150ms;
}

.btn-link:hover { gap: 10px; }

/* ════════════════════════════════════════════════════════════════════════════ */
/* 1. HERO                                                                     */
/* ════════════════════════════════════════════════════════════════════════════ */
.hero {
  background: #004B9C;
  padding: 80px var(--space-6) 0;
  position: relative;
  overflow: hidden;
  min-height: 90vh;
  display: flex;
  align-items: center;
}

/* Formes géométriques de fond */
.hero-bg { position: absolute; inset: 0; pointer-events: none; }

.hero-shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.hero-shape--1 { width: 600px; height: 600px; top: -200px; right: -100px; }
.hero-shape--2 { width: 400px; height: 400px; bottom: -150px; left: -100px; }
.hero-shape--3 { width: 200px; height: 200px; top: 50%; right: 25%; background: rgba(81, 174, 226, 0.05); border-color: rgba(81, 174, 226, 0.1); }

.hero-dots {
  position: absolute;
  right: 0;
  top: 0;
  width: 400px;
  height: 400px;
  opacity: 0.6;
}

.hero-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-16);
  align-items: center;
  position: relative;
  z-index: 1;
  width: 100%;
}

/* Contenu héro gauche */
.hero-content { color: white; }

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(81, 174, 226, 0.15);
  border: 1px solid rgba(81, 174, 226, 0.3);
  color: white;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 6px 14px;
  border-radius: 99px;
  margin-bottom: var(--space-6);
}

.badge-dot {
  width: 6px;
  height: 6px;
  background: #51AEE2;
  border-radius: 50%;
  animation: pulseDot 2s ease-in-out infinite;
}

@keyframes pulseDot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(0.8); }
}

.hero-title {
  font-size: clamp(2.25rem, 4.5vw, 3.5rem);
  font-weight: 900;
  line-height: 1.1;
  color: white;
  margin-bottom: var(--space-6);
  letter-spacing: -0.02em;
}

.hero-title-accent {
  color: #51AEE2;
}

.hero-desc {
  font-size: var(--text-lg);
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.75;
  margin-bottom: var(--space-8);
  max-width: 520px;
}

.hero-actions {
  display: flex;
  gap: var(--space-4);
  flex-wrap: wrap;
  margin-bottom: var(--space-8);
}

.hero-trust {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-5);
}

.trust-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
}

/* Visuel héro droit */
.hero-visual {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 520px;
}

/* ── Image médicale + masque dégradé ──────────────────────── */
/* Positionné en enfant direct de .hero pour être collé au header */
.hero-img-wrapper {
  position: absolute;
  top: 0;
  right: 0;
  width: 54%;
  bottom: 0;
  overflow: hidden;
  z-index: 0;
  /* Masque dégradé : fondu gauche → pleinement visible à droite */
  -webkit-mask-image: linear-gradient(
    to right,
    transparent 0%,
    rgba(0, 0, 0, 0.5) 20%,
    black 42%,
    black 100%
  );
  mask-image: linear-gradient(
    to right,
    transparent 0%,
    rgba(0, 0, 0, 0.5) 20%,
    black 42%,
    black 100%
  );
}

.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  opacity: 0.78;
  display: block;
}

/* Vignette haut / bas pour la profondeur */
.hero-img-wrapper::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(0, 26, 61, 0.4) 0%,
    rgba(0, 26, 61, 0) 20%,
    rgba(0, 26, 61, 0) 72%,
    rgba(0, 26, 61, 0.5) 100%
  );
  pointer-events: none;
}

.hero-card-main {
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: var(--space-4);
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.2), 0 8px 32px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 300px;
  margin-right: auto;
  margin-left: 0;
  position: relative;
  z-index: 2;
}

@keyframes floatCard {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.hero-card-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
  padding-bottom: var(--space-5);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.hc-icon {
  width: 48px;
  height: 48px;
  background: rgba(245, 158, 11, 0.15);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hc-label {
  font-size: var(--text-sm);
  font-weight: 700;
  color: #ffffff;
  margin: 0;
}

.hc-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.65);
  margin: 0;
}

.hc-status {
  margin-left: auto;
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 99px;
  border: 1px solid rgba(16, 185, 129, 0.2);
  flex-shrink: 0;
}

.hc-body {
  display: grid;
  grid-template-columns: 1fr auto 1fr auto 1fr;
  gap: var(--space-2);
  align-items: center;
  text-align: center;
}

.hc-stat-value {
  display: block;
  font-size: 18px;
  font-weight: 800;
  color: #ffffff;
  line-height: 1;
  margin-bottom: 4px;
}

.hc-stat-label {
  display: block;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
}

.hc-stat-sep {
  width: 1px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
}

/* Cartes flottantes */
.hero-float {
  position: absolute;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 14px;
  padding: 12px 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 150px;
  z-index: 2;
}

.hero-float--tl { top: -20px; left: -30px; animation: floatCard 4s ease-in-out 1s infinite; }
.hero-float--br { bottom: 20px; right: -20px; animation: floatCard 4s ease-in-out 2s infinite; }

.float-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.65);
  margin: 0;
}

.float-val {
  font-size: 15px;
  font-weight: 800;
  color: #ffffff;
  margin: 0;
}

/* Vague de séparation */
.hero-wave {
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  line-height: 0;
}

.hero-wave svg { display: block; width: 100%; }

/* ════════════════════════════════════════════════════════════════════════════ */
/* 2. TRUST STRIP                                                              */
/* ════════════════════════════════════════════════════════════════════════════ */
.trust-strip {
  background: #F1F5F9;
  padding: var(--space-6) var(--space-6);
  /* pas de border-bottom : le pont de transition prend le relais */
}


.trust-strip-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: var(--space-8);
  flex-wrap: wrap;
}

.trust-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #94A3B8;
  white-space: nowrap;
  margin: 0;
}

.trust-logos {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  flex-wrap: wrap;
  flex: 1;
}

.trust-logo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #475569;
  font-size: 13px;
  font-weight: 700;
  opacity: 0.7;
  transition: opacity 150ms;
}

.trust-logo-item:hover { opacity: 1; }

.trust-dots {
  font-weight: 400;
  margin: 0 2px;
}

.trust-logo-img { width: 24px; height: 24px; object-fit: contain; }

/* Logo image réel — même taille que les icônes SVG */
.trust-logo-img--real {
  width: 24px;
  height: 24px;
  object-fit: contain;
  border-radius: 4px;
}

.trust-sep { width: 1px; height: 28px; background: #CBD5E1; }

/* ════════════════════════════════════════════════════════════════════════════ */
/* 3. SERVICES — Interactive Spotlight                                         */
/* ════════════════════════════════════════════════════════════════════════════ */
.services-section { overflow: hidden; }

.services-layout {
  display: grid;
  grid-template-columns: 38% 62%;
  min-height: 660px;
}

/* ── Colonne gauche (navy) ── */
.services-nav {
  background: #004B9C;
  padding: 72px 48px;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.services-nav-header { flex-shrink: 0; }

.svc-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #51AEE2;
  margin: 0 0 var(--space-3);
}

.svc-heading {
  font-size: clamp(1.4rem, 2.2vw, 2rem);
  font-weight: 900;
  color: white;
  line-height: 1.15;
  margin: 0 0 var(--space-3);
  letter-spacing: -0.02em;
}

.svc-subhead {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.5);
  margin: 0;
  line-height: 1.6;
}

.svc-tabs {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.svc-tab {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  border: 1px solid transparent;
  background: transparent;
  color: rgba(255, 255, 255, 0.55);
  cursor: pointer;
  animation: svc-tab-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: var(--delay, 0ms);
  transition: all 180ms ease;
  font-family: var(--font-sans);
  text-align: left;
  width: 100%;
}

.svc-tab:hover {
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.9);
}

.svc-tab--active {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.12);
  border-left: 3px solid var(--tc, #51AEE2);
  color: white;
}

.svc-tab-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 180ms;
}

.svc-tab--active .svc-tab-dot { opacity: 1; }

.svc-tab-icon {
  width: 34px;
  height: 34px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 180ms;
}

.svc-tab--active .svc-tab-icon { background: rgba(255, 255, 255, 0.14); }

.svc-tab-info { flex: 1; min-width: 0; }

.svc-tab-name {
  display: block;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.svc-tab-line {
  display: block;
  font-size: 11px;
  opacity: 0.55;
  margin-top: 2px;
}

.svc-tab-arrow {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 180ms, transform 180ms;
}

.svc-tab--active .svc-tab-arrow {
  opacity: 1;
  transform: translateX(0);
}

/* ── Colonne droite (panneau) ── */
.services-panel-wrap {
  background: #F1F5F9;
  display: flex;
  align-items: stretch;
  overflow: hidden;
  position: relative;
}

/* Motif géométrique subtil en fond */
.services-panel-wrap::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(circle at 85% 15%, rgba(81,174,226,0.06) 0%, transparent 50%),
    radial-gradient(circle at 15% 85%, rgba(0,75,156,0.04) 0%, transparent 50%);
  pointer-events: none;
}

.services-panel {
  padding: 64px 72px;
  position: relative;
  width: 100%;
  z-index: 1;
}

/* Numéro décoratif géant */
.panel-num {
  position: absolute;
  top: 24px;
  right: 48px;
  font-size: 140px;
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.05em;
  opacity: 0.06;
  pointer-events: none;
  user-select: none;
}

/* Icône */
.panel-icon-wrap {
  width: 80px;
  height: 80px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-5);
}

/* Tag */
.panel-tag {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  padding: 5px 14px;
  border-radius: 999px;
  margin-bottom: var(--space-4);
}

/* Titre */
.panel-headline {
  font-size: clamp(1.35rem, 2.4vw, 1.85rem);
  font-weight: 800;
  color: #0F172A;
  line-height: 1.2;
  margin: 0 0 var(--space-4);
  letter-spacing: -0.01em;
  max-width: 480px;
}

/* Description */
.panel-desc {
  font-size: 15px;
  color: #64748B;
  line-height: 1.8;
  margin: 0 0 var(--space-7);
  max-width: 500px;
}

/* Garanties */
.panel-features {
  list-style: none;
  padding: 0;
  margin: 0 0 var(--space-8);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.panel-feat {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  color: #1E293B;
  font-weight: 500;
  line-height: 1.4;
}

.panel-feat-check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* CTA */
.panel-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  border-radius: var(--radius-lg);
  color: white;
  font-size: var(--text-sm);
  font-weight: 700;
  text-decoration: none;
  transition: opacity 200ms, transform 200ms, box-shadow 200ms;
}

.panel-cta:hover {
  opacity: 0.9;
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18);
}

/* ── Transition slide ── */
.svc-slide-enter-active,
.svc-slide-leave-active {
  transition: opacity 220ms ease, transform 220ms ease;
}

.svc-slide-enter-from {
  opacity: 0;
  transform: translateY(14px);
}

.svc-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* 4. ABOUT                                                                    */
/* ════════════════════════════════════════════════════════════════════════════ */
.about-section {
  background: white;
  padding: 0 0 100px;
}

.about-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 var(--space-6);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-16);
  align-items: center;
}

.about-visual {
  position: relative;
}

.about-img-bg {
  border-radius: 24px;
  height: 480px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 75, 156, 0.18);
}

.about-person-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  display: block;
}

.about-badge {
  position: absolute;
  bottom: -20px;
  right: -20px;
  background: white;
  border-radius: 16px;
  padding: var(--space-5) var(--space-6);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.15);
  text-align: center;
}

.about-badge-num {
  display: block;
  font-size: 2.5rem;
  font-weight: 900;
  color: #004B9C;
  line-height: 1;
}

.about-badge-num span { font-size: 1.5rem; color: #51AEE2; }

.about-badge-label {
  font-size: 12px;
  color: #64748B;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.about-content { }

.about-title { margin-bottom: var(--space-5); }

.about-desc {
  font-size: var(--text-base);
  color: #475569;
  line-height: 1.8;
  margin-bottom: var(--space-8);
}

.about-features {
  list-style: none;
  padding: 0;
  margin: 0 0 var(--space-8) 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.about-feature {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-sm);
  color: #374151;
  font-weight: 500;
}

.feat-check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #004B9C;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.about-actions {
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* 5. STATS                                                                    */
/* ════════════════════════════════════════════════════════════════════════════ */
.stats-section {
  background: #004B9C;
  padding: 80px var(--space-6);
  position: relative;
  overflow: hidden;
}

.stats-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.stats-bg svg { position: absolute; bottom: 0; width: 100%; }

.stats-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-6);
  position: relative;
  z-index: 1;
}

.stat-card {
  text-align: center;
  padding: var(--space-6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(4px);
  transition: all 250ms ease;
}

.stat-card:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-4px);
}

.stat-icon {
  display: flex;
  justify-content: center;
  margin-bottom: var(--space-4);
}

.stat-value {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 900;
  color: #51AEE2;
  line-height: 1;
  margin-bottom: var(--space-2);
}

.stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* 6. STEPS                                                                    */
/* ════════════════════════════════════════════════════════════════════════════ */
.steps-section {
  padding: 100px 0;
  background: #F8FAFC;
  text-align: center;
}

.steps-section .section-title { margin-bottom: var(--space-12); }

.steps-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
  align-items: start;
}

.step-card {
  background: white;
  border-radius: 20px;
  padding: var(--space-8) var(--space-6);
  text-align: center;
  border: 1px solid #E2E8F0;
  position: relative;
  transition: all 250ms ease;
}

.step-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);
  border-color: #51AEE2;
}

.step-top {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
  flex-direction: column;
}

.step-num {
  font-size: 3rem;
  font-weight: 900;
  color: #E2E8F0;
  line-height: 1;
}

.step-icon-wrap {
  width: 64px;
  height: 64px;
  background: rgba(0, 75, 156, 0.08);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-title {
  font-size: var(--text-base);
  font-weight: 700;
  color: #0F172A;
  margin-bottom: var(--space-3);
}

.step-desc {
  font-size: var(--text-sm);
  color: #64748B;
  line-height: 1.7;
}

.step-arrow {
  position: absolute;
  top: 50px;
  right: -24px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* 7. PRODUCTS                                                                 */
/* ════════════════════════════════════════════════════════════════════════════ */
.products-section {
  padding: 100px 0;
  background: white;
  text-align: center;
}

.products-section .section-title,
.products-section .section-subtitle { text-align: center; }

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--space-6);
  text-align: left;
  padding: var(--space-4) var(--space-6);
}

.product-card {
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 20px;
  overflow: hidden;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  transition: all 250ms ease;
  position: relative;
}

.product-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.1);
  border-color: var(--accent);
}

/* ── Bannière produit ──────────────────────────────────────── */
.product-banner {
  position: relative;
  height: 172px;
  overflow: hidden;
  flex-shrink: 0;
}

.product-banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
  transition: transform 400ms ease;
}

.product-card:hover .product-banner-img {
  transform: scale(1.06);
}

.product-banner-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-banner-emoji {
  font-size: 4rem;
  opacity: 0.35;
  filter: grayscale(0.2);
}

/* Fondu bas de bannière → corps blanc */
.product-banner-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 45%,
    rgba(255, 255, 255, 0.6) 80%,
    white 100%
  );
  pointer-events: none;
}

/* Pastille icône */
.product-banner-badge {
  position: absolute;
  bottom: -20px;
  left: var(--space-6);
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  border: 3px solid white;
  z-index: 1;
}

.product-banner-badge-icon {
  font-size: 1.4rem;
  line-height: 1;
}

.product-body {
  padding: var(--space-8) var(--space-8) var(--space-6);
  padding-top: calc(var(--space-8) + 12px); /* espace sous la pastille */
  flex: 1;
}

.product-name {
  font-size: var(--text-xl);
  font-weight: 800;
  color: #0F172A;
  margin-bottom: var(--space-3);
}

.product-desc {
  font-size: var(--text-sm);
  color: #64748B;
  line-height: 1.7;
  margin-bottom: var(--space-4);
}

.product-formulas {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #94A3B8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.product-footer {
  padding: var(--space-4) var(--space-8);
  border-top: 1px solid #F1F5F9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #FAFBFF;
}

.product-cta-text {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #374151;
}

.product-cta-arrow { display: flex; align-items: center; transition: transform 200ms; }
.product-card:hover .product-cta-arrow { transform: translateX(4px); }

/* Skeleton */
.product-card--skeleton {
  height: 420px;
  background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  pointer-events: none;
}

@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

.products-error {
  text-align: center;
  padding: var(--space-16);
  color: #94A3B8;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* 8. TESTIMONIALS                                                             */
/* ════════════════════════════════════════════════════════════════════════════ */
.testimonials-section {
  padding: 100px 0;
  background: #F8FAFC;
  text-align: center;
}

.testimonials-section .section-title { margin-bottom: var(--space-12); }

.testimonials-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
  text-align: left;
}

.testimonial-card {
  background: white;
  border-radius: 20px;
  padding: var(--space-8);
  border: 1px solid #E2E8F0;
  position: relative;
  transition: all 250ms ease;
}

.testimonial-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);
}

.t-stars {
  display: flex;
  gap: 3px;
  margin-bottom: var(--space-4);
}

.t-quote-icon {
  margin-bottom: var(--space-3);
}

.t-text {
  font-size: var(--text-sm);
  color: #374151;
  line-height: 1.8;
  margin-bottom: var(--space-6);
  font-style: italic;
}

.t-author {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.t-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}

.t-name {
  font-size: var(--text-sm);
  font-weight: 700;
  color: #0F172A;
  margin: 0 0 2px 0;
}

.t-role {
  font-size: 12px;
  color: #94A3B8;
  margin: 0;
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* 9. ADVANTAGES                                                               */
/* ════════════════════════════════════════════════════════════════════════════ */
.advantages-section {
  padding: 100px 0;
  background: white;
}

.adv-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-8);
  margin-bottom: var(--space-12);
}

.adv-header .section-title { margin: 0; }

.adv-cta { flex-shrink: 0; }

.advantages-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
}

.adv-card {
  padding: var(--space-8);
  border: 1px solid #E2E8F0;
  border-radius: 20px;
  transition: all 250ms ease;
  background: white;
}

.adv-card:hover {
  border-color: #51AEE2;
  transform: translateY(-4px);
  box-shadow: 0 16px 48px rgba(0, 75, 156, 0.08);
}

.adv-icon {
  width: 60px;
  height: 60px;
  border-radius: 14px;
  background: rgba(0, 75, 156, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-5);
  transition: all 250ms ease;
  color: #004B9C; /* hérité par stroke="currentColor" dans les SVGs */
}

.adv-card:hover .adv-icon {
  background: #004B9C;
  color: white; /* change stroke="currentColor" en blanc au hover */
}

.adv-title-text {
  font-size: var(--text-base);
  font-weight: 700;
  color: #0F172A;
  margin-bottom: var(--space-3);
}

.adv-desc {
  font-size: var(--text-sm);
  color: #64748B;
  line-height: 1.7;
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* 10. CTA                                                                     */
/* ════════════════════════════════════════════════════════════════════════════ */
.cta-section {
  background: #004B9C;
  padding: 100px var(--space-6);
  position: relative;
  overflow: hidden;
  text-align: center;
}

.cta-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.cta-shape {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.cta-shape--1 { width: 500px; height: 500px; top: -250px; right: -100px; }
.cta-shape--2 { width: 350px; height: 350px; bottom: -150px; left: -100px; }

.cta-inner {
  max-width: 700px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

.cta-icon {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: rgba(81, 174, 226, 0.15);
  border: 1px solid rgba(81, 174, 226, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--space-8);
}

.cta-title {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 900;
  color: white;
  margin-bottom: var(--space-5);
  letter-spacing: -0.02em;
}

.cta-subtitle {
  font-size: var(--text-lg);
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.7;
  margin-bottom: var(--space-10);
}

.cta-actions {
  display: flex;
  gap: var(--space-4);
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: var(--space-10);
}

.cta-btn { font-size: var(--text-base); padding: 16px 36px; }

.cta-info-strip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-8);
  flex-wrap: wrap;
}

.cta-info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE                                                                  */
/* ════════════════════════════════════════════════════════════════════════════ */
@media (max-width: 1024px) {
  .stats-inner { grid-template-columns: repeat(2, 1fr); }
  .steps-grid { grid-template-columns: repeat(2, 1fr); }
  .step-arrow { display: none; }
  .adv-header { flex-direction: column; align-items: flex-start; }
  .testimonials-grid { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .hero { min-height: auto; padding: 60px var(--space-4) 60px; }
  .hero-inner { grid-template-columns: 1fr; gap: var(--space-8); }
  .hero-visual { display: none; }
  .hero-img-wrapper { display: none; }

  .about-inner { grid-template-columns: 1fr; gap: var(--space-10); }
  .about-img-bg { height: 280px; }
  .about-badge { right: 0; bottom: -16px; }

  .stats-inner { grid-template-columns: 1fr 1fr; gap: var(--space-4); }
  .steps-grid { grid-template-columns: 1fr; max-width: 400px; margin: 0 auto; }
  .services-layout { grid-template-columns: 1fr; }

  .services-nav { padding: 48px 24px; }
  .services-panel { padding: 48px 32px; }
  .panel-features { grid-template-columns: 1fr; }
  .panel-num { font-size: 80px; top: 16px; right: 24px; }
  .advantages-grid { grid-template-columns: 1fr; }

  .trust-strip-inner { flex-direction: column; gap: var(--space-4); align-items: flex-start; }
  .trust-logos { gap: var(--space-4); }
  .trust-sep { display: none; }

  .adv-header { gap: var(--space-5); }
  .cta-info-strip { gap: var(--space-4); }
  .cta-actions { flex-direction: column; align-items: center; }
  .cta-btn { width: 100%; justify-content: center; }
  .hero-trust { flex-direction: column; gap: var(--space-2); }
}

@media (max-width: 480px) {
  .stats-inner { grid-template-columns: 1fr; }
  .products-grid { grid-template-columns: 1fr; }
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS — HERO (au chargement)                                           */
/* ════════════════════════════════════════════════════════════════════════════ */
@keyframes fadeDown {
  from { opacity: 0; transform: translateY(-18px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeRight {
  from { opacity: 0; transform: translateX(40px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes fadeLeft {
  from { opacity: 0; transform: translateX(-40px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes floatBob {
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-10px); }
}
@keyframes floatBobAlt {
  0%, 100% { transform: translateY(-6px); }
  50%       { transform: translateY(6px); }
}

.ha-badge {
  animation: fadeDown 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both;
}
.ha-title {
  animation: fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.25s both;
}
.ha-desc {
  animation: fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.4s both;
}
.ha-actions {
  animation: fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.55s both;
}
.ha-trust {
  animation: fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.7s both;
}
.ha-card {
  animation:
    fadeRight 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.45s both,
    floatCard 4s ease-in-out 1.25s infinite;
}
.ha-float1 {
  animation:
    fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.65s both,
    floatBob 4s ease-in-out 1.2s infinite;
}
.ha-float2 {
  animation:
    fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.8s both,
    floatBobAlt 4.5s ease-in-out 1.5s infinite;
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS — SCROLL REVEAL                                                  */
/* ════════════════════════════════════════════════════════════════════════════ */
.reveal {
  opacity: 0;
  transform: translateY(32px);
  transition:
    opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: var(--delay, 0ms);
}
.reveal--left {
  transform: translateX(-40px);
}
.reveal--right {
  transform: translateX(40px);
}
.reveal.is-visible {
  opacity: 1;
  transform: translate(0, 0);
}

@keyframes svc-tab-in {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Hover lift sur les cartes */
.stat-card   { transition: transform 0.3s ease, box-shadow 0.3s ease; }
.step-card   { transition: transform 0.3s ease, box-shadow 0.3s ease; }
.adv-card    { transition: transform 0.3s ease, box-shadow 0.3s ease; }
.testimonial-card { transition: transform 0.3s ease, box-shadow 0.3s ease; }

.stat-card:hover,
.step-card:hover,
.adv-card:hover,
.testimonial-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 16px 40px rgba(0, 75, 156, 0.12);
}

/* ════════════════════════════════════════════════════════════════════════════ */
/* BOUTONS CLIGNOTANTS                                                         */
/* ════════════════════════════════════════════════════════════════════════════ */
@keyframes pulsGold {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7), 0 4px 14px rgba(245, 158, 11, 0.4);
    transform: scale(1);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(245, 158, 11, 0), 0 4px 20px rgba(245, 158, 11, 0.6);
    transform: scale(1.03);
  }
}
@keyframes pulsOutline {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.6);
    transform: scale(1);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(255, 255, 255, 0);
    transform: scale(1.03);
  }
}

@keyframes shake {
  0%,100% { transform: translateX(0) rotate(0deg); }
  15%      { transform: translateX(-6px) rotate(-2deg); }
  30%      { transform: translateX(6px) rotate(2deg); }
  45%      { transform: translateX(-5px) rotate(-1.5deg); }
  60%      { transform: translateX(5px) rotate(1.5deg); }
  75%      { transform: translateX(-3px) rotate(-1deg); }
  90%      { transform: translateX(3px) rotate(1deg); }
}

.btn-pulse {
  animation: pulsGold 2.2s ease-in-out infinite;
}
.btn-shake {
  animation: shake 0.6s cubic-bezier(0.36, 0.07, 0.19, 0.97) both !important;
}
.btn-pulse-outline {
  animation: pulsOutline 2.2s ease-in-out 1.1s infinite;
}

@media (prefers-reduced-motion: reduce) {
  .hero-card-main, .hero-float, .badge-dot { animation: none; }
  .ha-badge, .ha-title, .ha-desc, .ha-actions, .ha-trust,
  .ha-card, .ha-float1, .ha-float2 {
    animation: none;
    opacity: 1;
  }
  .reveal { opacity: 1; transform: none; transition: none; }
  .svc-tab { animation: none; }
  .btn-pulse, .btn-pulse-outline { animation: none; }
  * { transition-duration: 0ms !important; }
}
</style>
