<template>
  <div class="subscription-page">

    <!-- ── Loading ──────────────────────────────────────────────────────────── -->
    <div v-if="loading" class="page-loader"><div class="spinner" /></div>

    <template v-else-if="formula">

      <!-- ── Hero résumé formule ──────────────────────────────────────────── -->
      <section class="sub-hero">
        <div class="sub-hero-inner">
          <RouterLink :to="`/produits/${formula.product.slug}`" class="btn-back">← Retour aux formules</RouterLink>
          <div class="sub-hero-content">
            <div class="sub-hero-info">
              <span class="sub-product-name">{{ formula.product.name }}</span>
              <h1 class="sub-formula-name">{{ formula.name }}</h1>
            </div>
            <div class="sub-hero-actions" v-if="selectedClass">
              <div class="sub-hero-price">
                <span class="sub-price-label">Prime annuelle</span>
                <span class="sub-price-amount">{{ formatFCFA(totalPremium) }}</span>
                <span class="sub-price-class">
                  {{ isHealthProduct
                    ? ({ '1': 'Individuelle', '2': 'Duo', '3': 'Famille' } as Record<string,string>)[form.activityClass] ?? form.activityClass
                    : 'Classe ' + selectedClass }}
                </span>
              </div>
              <button
                v-if="isHealthProduct && currentStepKey === 'info'"
                type="button"
                class="btn-add-child"
                @click="addExtraChild"
              >
                <span class="btn-add-child-plus">+</span>
                <span class="btn-add-child-body">
                  <span class="btn-add-child-title">Ajouter un enfant</span>
                  <span class="btn-add-child-sub">+{{ formatFCFA(extraChildPrice) }}/an</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- ── Steps bar ─────────────────────────────────────────────────────── -->
      <div class="steps-bar">
        <div class="steps-bar-inner">
          <div v-for="(s, i) in steps" :key="s.key"
            class="step"
            :class="{ active: currentStep === i + 1, done: currentStep > i + 1 }">
            <span class="step-num">{{ currentStep > i + 1 ? '✓' : i + 1 }}</span>
            <span class="step-label">{{ s.label }}</span>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE 1 — Informations                                            -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'info'" class="step-content">
        <div class="form-wrapper">

          <!-- Souscripteur -->
          <section class="form-section">
            <div class="form-section-header">
              <span class="form-section-icon">👤</span>
              <div>
                <h2 class="form-section-title">Souscripteur</h2>
                <p class="form-section-sub">La personne qui souscrit le contrat</p>
              </div>
            </div>
            <div class="form-grid">
              <SInput
                v-model="form.subscriberName"
                label="Nom complet"
                placeholder="Ex : Kouassi Jean-Baptiste"
                :required="true"
                :error-message="errors.subscriberName"
              />
              <SInput
                v-model="form.subscriberPhone"
                label="Téléphone"
                type="tel"
                placeholder="Ex : 07 00 00 00 00"
                :required="true"
                :error-message="errors.subscriberPhone"
              />
            </div>
          </section>

          <!-- ══ ASSURÉ + BÉNÉFICIAIRE (produits non-santé) ══════════════════ -->
          <template v-if="!isHealthProduct">
            <div class="form-divider" />
            <section class="form-section">
              <div class="form-section-header">
                <span class="form-section-icon">🛡️</span>
                <div>
                  <h2 class="form-section-title">Assuré</h2>
                  <p class="form-section-sub">La personne couverte par le contrat</p>
                </div>
              </div>
              <div class="form-grid">
                <SInput v-model="form.insuredName" label="Nom complet" placeholder="Ex : Kouassi Jean-Baptiste" :required="true" :error-message="errors.insuredName" />
                <SInput v-model="form.insuredPhone" label="Téléphone" type="tel" placeholder="Ex : 07 00 00 00 00" :required="true" :error-message="errors.insuredPhone" />
                <SInput v-model="form.insuredBirthDate" label="Date de naissance" type="date" :required="true" :error-message="errors.insuredBirthDate" :help-text="eligibilityNote" />
                <SInput v-model="form.insuredCniNumber" label="Numéro CNI" placeholder="Ex : CI0123456789" :required="true" :error-message="errors.insuredCniNumber" />
                <div class="input-full">
                  <SInput v-model="form.activityType" label="Profession / Activité" placeholder="Ex : Enseignant, Mécanicien…" :required="true" :error-message="errors.activityType" />
                </div>
              </div>
            </section>
            <div class="form-divider" />
            <section class="form-section">
              <div class="form-section-header">
                <span class="form-section-icon">🤝</span>
                <div>
                  <h2 class="form-section-title">Bénéficiaire</h2>
                  <p class="form-section-sub">La personne qui recevra l'indemnisation</p>
                </div>
              </div>
              <div class="form-grid">
                <SInput v-model="form.beneficiaryName" label="Nom complet" placeholder="Ex : Kouassi Marie" :required="true" :error-message="errors.beneficiaryName" />
                <SInput v-model="form.beneficiaryPhone" label="Téléphone" type="tel" placeholder="Ex : 07 00 00 00 00" :required="true" :error-message="errors.beneficiaryPhone" />
              </div>
            </section>
          </template>

          <!-- ══ ASSURÉS (produits santé) ════════════════════════════════════ -->
          <template v-else>

            <!-- ── Assuré principal ──────────────────────────────────────────── -->
            <div class="form-divider" />
            <section class="form-section">
              <div class="form-section-header">
                <span class="form-section-icon">🛡️</span>
                <div>
                  <h2 class="form-section-title">Assuré principal</h2>
                  <p class="form-section-sub">La personne principale couverte par le contrat</p>
                </div>
              </div>
              <div class="form-grid">
                <SInput v-model="healthPrimary.name" label="Nom complet" placeholder="Ex : Kouassi Jean-Baptiste" :required="true" :error-message="healthErrors['primary.name']" />
                <SInput v-model="healthPrimary.profession" label="Profession" placeholder="Ex : Enseignant, Commerçant…" :required="true" :error-message="healthErrors['primary.profession']" />
                <div class="input-full">
                  <SInput v-model="healthPrimary.address" label="Lieu de résidence" placeholder="Ex : Cocody Riviera 3, Abidjan" :required="true" :error-message="healthErrors['primary.address']" />
                </div>
                <SInput v-model="healthPrimary.cmuNumber" label="N° CMU (optionnel)" placeholder="Ex : CMU123456789" />
                <SInput v-model="healthPrimary.phone" label="Téléphone mobile" type="tel" placeholder="Ex : 07 00 00 00 00" :required="true" :error-message="healthErrors['primary.phone']" />
                <SInput v-model="healthPrimary.email" label="Email (optionnel)" type="email" placeholder="Ex : kouassi@email.com" />
                <div class="gender-field">
                  <label class="hp-label">Sexe <span class="required-star">*</span></label>
                  <div class="gender-btns">
                    <button type="button" class="gender-btn" :class="{ 'gender-btn--active': healthPrimary.gender === 'M' }" @click="healthPrimary.gender = 'M'">♂ Homme</button>
                    <button type="button" class="gender-btn" :class="{ 'gender-btn--active': healthPrimary.gender === 'F' }" @click="healthPrimary.gender = 'F'">♀ Femme</button>
                  </div>
                  <p v-if="healthErrors['primary.gender']" class="hp-error">{{ healthErrors['primary.gender'] }}</p>
                </div>
                <div class="hp-select-field">
                  <label class="hp-label">Situation matrimoniale <span class="required-star">*</span></label>
                  <select class="hp-select" v-model="healthPrimary.maritalStatus">
                    <option value="">Sélectionner…</option>
                    <option value="Célibataire">Célibataire</option>
                    <option value="Marié(e)">Marié(e)</option>
                    <option value="Divorcé(e)">Divorcé(e)</option>
                    <option value="Veuf/Veuve">Veuf/Veuve</option>
                    <option value="Union libre">Union libre</option>
                  </select>
                  <p v-if="healthErrors['primary.maritalStatus']" class="hp-error">{{ healthErrors['primary.maritalStatus'] }}</p>
                </div>
                <SInput v-model="healthPrimary.weight" label="Poids (kg)" placeholder="Ex : 70" :required="true" :error-message="healthErrors['primary.weight']" />
                <SInput v-model="healthPrimary.height" label="Taille (cm)" placeholder="Ex : 170" :required="true" :error-message="healthErrors['primary.height']" />
                <SInput v-model="healthPrimary.birthDate" label="Date de naissance" type="date" :required="true" :error-message="healthErrors['primary.birthDate']" :help-text="eligibilityNote" />
                <div class="s-input-wrapper" :class="{ 's-input-wrapper--error': !!healthErrors['primary.bloodPressure'] }">
                  <label class="s-input-label">Tension artérielle <span class="s-input-required" aria-hidden="true">*</span></label>
                  <div class="s-input-container">
                    <input
                      class="s-input" :class="{ 's-input--error': !!healthErrors['primary.bloodPressure'] }"
                      :value="healthPrimary.bloodPressure"
                      placeholder="120/80"
                      maxlength="7"
                      inputmode="numeric"
                      @input="onBpInput($event, 'primary')"
                    />
                  </div>
                  <p v-if="healthErrors['primary.bloodPressure']" class="hp-error" role="alert" aria-live="polite">{{ healthErrors['primary.bloodPressure'] }}</p>
                </div>
                <div class="hp-select-field">
                  <label class="hp-label">Groupe sanguin <span class="required-star">*</span></label>
                  <select class="hp-select" v-model="healthPrimary.bloodGroup">
                    <option value="">Sélectionner…</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                  <p v-if="healthErrors['primary.bloodGroup']" class="hp-error">{{ healthErrors['primary.bloodGroup'] }}</p>
                </div>
              </div>
            </section>

            <!-- ── Conjoint(e) (Duo + Famille) ───────────────────────────────── -->
            <template v-if="coverageType === 'duo' || coverageType === 'famille'">
              <div class="form-divider" />
              <section class="form-section">
                <div class="form-section-header">
                  <span class="form-section-icon">👫</span>
                  <div>
                    <h2 class="form-section-title">Conjoint(e)</h2>
                    <p class="form-section-sub">Le/la conjoint(e) couvert(e) par le contrat</p>
                  </div>
                </div>
                <div class="form-grid">
                  <SInput v-model="healthSpouse.name" label="Nom complet" placeholder="Ex : Kouassi Marie" :required="true" :error-message="healthErrors['spouse.name']" />
                  <SInput v-model="healthSpouse.profession" label="Profession" placeholder="Ex : Infirmière, Commerçante…" :required="true" :error-message="healthErrors['spouse.profession']" />
                  <div class="input-full">
                    <SInput v-model="healthSpouse.address" label="Lieu de résidence" placeholder="Ex : Cocody Riviera 3, Abidjan" :required="true" :error-message="healthErrors['spouse.address']" />
                  </div>
                  <SInput v-model="healthSpouse.cmuNumber" label="N° CMU (optionnel)" placeholder="Ex : CMU123456789" />
                  <SInput v-model="healthSpouse.phone" label="Téléphone mobile" type="tel" placeholder="Ex : 07 00 00 00 00" :required="true" :error-message="healthErrors['spouse.phone']" />
                  <SInput v-model="healthSpouse.email" label="Email (optionnel)" type="email" placeholder="Ex : kouassi@email.com" />
                  <div class="gender-field">
                    <label class="hp-label">Sexe <span class="required-star">*</span></label>
                    <div class="gender-btns">
                      <button type="button" class="gender-btn" :class="{ 'gender-btn--active': healthSpouse.gender === 'M' }" @click="healthSpouse.gender = 'M'">♂ Homme</button>
                      <button type="button" class="gender-btn" :class="{ 'gender-btn--active': healthSpouse.gender === 'F' }" @click="healthSpouse.gender = 'F'">♀ Femme</button>
                    </div>
                    <p v-if="healthErrors['spouse.gender']" class="hp-error">{{ healthErrors['spouse.gender'] }}</p>
                  </div>
                  <div class="hp-select-field">
                    <label class="hp-label">Situation matrimoniale <span class="required-star">*</span></label>
                    <select class="hp-select" v-model="healthSpouse.maritalStatus">
                      <option value="">Sélectionner…</option>
                      <option value="Célibataire">Célibataire</option>
                      <option value="Marié(e)">Marié(e)</option>
                      <option value="Divorcé(e)">Divorcé(e)</option>
                      <option value="Veuf/Veuve">Veuf/Veuve</option>
                      <option value="Union libre">Union libre</option>
                    </select>
                    <p v-if="healthErrors['spouse.maritalStatus']" class="hp-error">{{ healthErrors['spouse.maritalStatus'] }}</p>
                  </div>
                  <SInput v-model="healthSpouse.weight" label="Poids (kg)" placeholder="Ex : 60" :required="true" :error-message="healthErrors['spouse.weight']" />
                  <SInput v-model="healthSpouse.height" label="Taille (cm)" placeholder="Ex : 165" :required="true" :error-message="healthErrors['spouse.height']" />
                  <SInput v-model="healthSpouse.birthDate" label="Date de naissance" type="date" :required="true" :error-message="healthErrors['spouse.birthDate']" />
                  <div class="s-input-wrapper" :class="{ 's-input-wrapper--error': !!healthErrors['spouse.bloodPressure'] }">
                    <label class="s-input-label">Tension artérielle <span class="s-input-required" aria-hidden="true">*</span></label>
                    <div class="s-input-container">
                      <input
                        class="s-input" :class="{ 's-input--error': !!healthErrors['spouse.bloodPressure'] }"
                        :value="healthSpouse.bloodPressure"
                        placeholder="120/80"
                        maxlength="7"
                        inputmode="numeric"
                        @input="onBpInput($event, 'spouse')"
                      />
                    </div>
                    <p v-if="healthErrors['spouse.bloodPressure']" class="hp-error" role="alert" aria-live="polite">{{ healthErrors['spouse.bloodPressure'] }}</p>
                  </div>
                  <div class="hp-select-field">
                    <label class="hp-label">Groupe sanguin <span class="required-star">*</span></label>
                    <select class="hp-select" v-model="healthSpouse.bloodGroup">
                      <option value="">Sélectionner…</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                    <p v-if="healthErrors['spouse.bloodGroup']" class="hp-error">{{ healthErrors['spouse.bloodGroup'] }}</p>
                  </div>
                </div>
              </section>
            </template>

            <!-- ── Enfants (Famille uniquement) ──────────────────────────────── -->
            <template v-if="coverageType === 'famille'">
              <template v-for="(child, idx) in healthChildren" :key="idx">
                <div class="form-divider" />
                <section class="form-section">
                  <div class="form-section-header">
                    <span class="form-section-icon">{{ ['👦','👧','🧒'][idx] }}</span>
                    <div>
                      <h2 class="form-section-title">Enfant {{ idx + 1 }}</h2>
                      <p class="form-section-sub">{{ ['Premier','Deuxième','Troisième'][idx] }} enfant couvert par le contrat</p>
                    </div>
                  </div>
                  <div class="form-grid">
                    <SInput v-model="child.name" label="Nom complet" placeholder="Ex : Kouassi Junior" :required="true" :error-message="healthErrors[`child${idx}.name`]" />
                    <SInput v-model="child.profession" label="Profession / Scolarité" placeholder="Ex : Élève, Étudiant…" :error-message="healthErrors[`child${idx}.profession`]" />
                    <SInput v-model="child.cmuNumber" label="N° CMU (optionnel)" placeholder="Ex : CMU123456789" />
                    <SInput v-model="child.phone" label="Téléphone mobile" type="tel" placeholder="Ex : 07 00 00 00 00" :error-message="healthErrors[`child${idx}.phone`]" />
                    <div class="gender-field">
                      <label class="hp-label">Sexe <span class="required-star">*</span></label>
                      <div class="gender-btns">
                        <button type="button" class="gender-btn" :class="{ 'gender-btn--active': child.gender === 'M' }" @click="child.gender = 'M'">♂ Garçon</button>
                        <button type="button" class="gender-btn" :class="{ 'gender-btn--active': child.gender === 'F' }" @click="child.gender = 'F'">♀ Fille</button>
                      </div>
                      <p v-if="healthErrors[`child${idx}.gender`]" class="hp-error">{{ healthErrors[`child${idx}.gender`] }}</p>
                    </div>
                    <SInput v-model="child.birthDate" label="Date de naissance" type="date" :required="true" :error-message="healthErrors[`child${idx}.birthDate`]" />
                  </div>
                </section>
              </template>
            </template>

            <!-- ── Enfants supplémentaires (tous types de couverture) ────────── -->
            <template v-for="(child, idx) in extraChildren" :key="`extra-${idx}`">
              <div class="form-divider" />
              <section class="form-section form-section--extra">
                <div class="form-section-header form-section-header--with-action">
                  <div class="form-section-header-left">
                    <span class="form-section-icon">👶</span>
                    <div>
                      <h2 class="form-section-title">Enfant supplémentaire {{ idx + 1 }}</h2>
                      <p class="form-section-sub">Enfant ajouté en option (+{{ formatFCFA(extraChildPrice) }}/an)</p>
                    </div>
                  </div>
                  <button type="button" class="btn-remove-child" @click="removeExtraChild(idx)">
                    <span class="btn-remove-icon">🗑</span>
                    <span>Supprimer</span>
                  </button>
                </div>
                <div class="form-grid">
                  <SInput v-model="child.name" label="Nom complet" placeholder="Ex : Kouassi Junior" :required="true" :error-message="healthErrors[`extra${idx}.name`]" />
                  <SInput v-model="child.profession" label="Profession / Scolarité" placeholder="Ex : Élève, Étudiant…" :error-message="healthErrors[`extra${idx}.profession`]" />
                  <SInput v-model="child.cmuNumber" label="N° CMU (optionnel)" placeholder="Ex : CMU123456789" />
                  <SInput v-model="child.phone" label="Téléphone mobile" type="tel" placeholder="Ex : 07 00 00 00 00" :error-message="healthErrors[`extra${idx}.phone`]" />
                  <div class="gender-field">
                    <label class="hp-label">Sexe <span class="required-star">*</span></label>
                    <div class="gender-btns">
                      <button type="button" class="gender-btn" :class="{ 'gender-btn--active': child.gender === 'M' }" @click="child.gender = 'M'">♂ Garçon</button>
                      <button type="button" class="gender-btn" :class="{ 'gender-btn--active': child.gender === 'F' }" @click="child.gender = 'F'">♀ Fille</button>
                    </div>
                    <p v-if="healthErrors[`extra${idx}.gender`]" class="hp-error">{{ healthErrors[`extra${idx}.gender`] }}</p>
                  </div>
                  <SInput v-model="child.birthDate" label="Date de naissance" type="date" :required="true" :error-message="healthErrors[`extra${idx}.birthDate`]" />
                </div>
              </section>
            </template>

          </template>

          <div class="form-divider" />

          <!-- Options souscrites -->
          <section class="form-section" v-if="formula.option1Surcharge || formula.option2Surcharges?.length">
            <div class="form-section-header">
              <span class="form-section-icon">➕</span>
              <div>
                <h2 class="form-section-title">Options complémentaires</h2>
                <p class="form-section-sub">Renforcez votre couverture avec des options</p>
              </div>
            </div>
            <div class="options-list">
              <!-- Option 1 -->
              <label class="option-card" v-if="formula.option1Surcharge" :class="{ 'option-card--active': form.option1 }">
                <input type="checkbox" v-model="form.option1" class="option-checkbox" />
                <div class="option-card-body">
                  <div class="option-card-title">Décès Toutes Causes</div>
                  <div class="option-card-desc">Extension de la garantie décès à toutes les causes (non accidentelles incluses)</div>
                </div>
                <span class="option-card-price">+{{ formatFCFA(Number(formula.option1Surcharge)) }}/an</span>
              </label>

              <!-- Option 2 -->
              <div class="option-card-group" v-if="formula.option2Surcharges?.length">
                <div class="option-card-group-title">Indemnité Journalière</div>
                <p class="option-card-group-desc">En cas d'incapacité temporaire, recevez une indemnité journalière</p>
                <div class="ij-options">
                  <button
                    v-for="s in (formula.option2Surcharges as any[])"
                    :key="s.dailyAmount"
                    type="button"
                    class="ij-btn"
                    :class="{ 'ij-btn--active': form.option2DailyAmount === s.dailyAmount }"
                    @click="toggleIJ(s.dailyAmount)"
                  >
                    <span class="ij-daily">{{ formatFCFA(s.dailyAmount) }}/jour</span>
                    <span class="ij-surcharge" v-if="form.activityClass">
                      +{{ formatFCFA(s.byClass[form.activityClass]) }}/an
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <!-- CTA -->
          <div class="form-actions">
            <SButton variant="outline" @click="$router.back()">Annuler</SButton>
            <SButton variant="primary" size="lg" @click="goToStep2" :icon-right="'→'">
              Vérifier mes informations
            </SButton>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE DOCUMENTS — Pièces justificatives (produits santé)         -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'documents'" class="step-content">
        <div class="form-wrapper">

          <!-- En-tête -->
          <div class="docs-page-header">
            <h2 class="docs-page-title">Pièces justificatives</h2>
            <p class="docs-page-sub">Téléchargez les documents requis pour chaque assuré. Formats acceptés : JPG, PNG ou PDF (max 5 Mo).</p>
            <div class="docs-legend-banner">
              <div class="docs-legend-item">
                <span class="docs-legend-icon">🪪</span>
                <span><strong>Adultes :</strong> Photocopie CNI recto + verso + photo numérique</span>
              </div>
              <div class="docs-legend-item">
                <span class="docs-legend-icon">📄</span>
                <span><strong>Enfants :</strong> Extrait de naissance + photo numérique</span>
              </div>
            </div>
          </div>

          <!-- ── Assuré principal ──────────────────────────────────────── -->
          <div class="form-divider" />
          <section class="form-section">
            <div class="form-section-header">
              <span class="form-section-icon" style="color:#14B8A6">🛡️</span>
              <div>
                <h2 class="form-section-title">Assuré principal</h2>
                <p class="form-section-sub">{{ healthPrimary.name || 'Assuré principal' }}</p>
              </div>
            </div>
            <div class="docs-grid docs-grid--adult">
              <!-- CNI Recto -->
              <div class="doc-item">
                <p class="doc-item-label">CNI Recto <span class="required-star">*</span></p>
                <label class="doc-slot" :class="{ 'doc-slot--uploaded': primaryDocs.cniRecto.file, 'doc-slot--error': !!docErrors['primary.cniRecto'] }">
                  <input type="file" class="doc-input" accept="image/*,.pdf" @change="handleFileUpload(primaryDocs.cniRecto, $event)" />
                  <template v-if="!primaryDocs.cniRecto.file">
                    <span class="doc-slot-icon">🪪</span>
                    <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                  </template>
                  <template v-else>
                    <span class="doc-done-icon">✅</span>
                    <div class="doc-file-info">
                      <span class="doc-filename">{{ primaryDocs.cniRecto.name }}</span>
                      <span class="doc-filesize">{{ formatBytes(primaryDocs.cniRecto.size) }}</span>
                    </div>
                    <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(primaryDocs.cniRecto, $event)">✕</button>
                  </template>
                </label>
                <p v-if="docErrors['primary.cniRecto']" class="doc-error">{{ docErrors['primary.cniRecto'] }}</p>
              </div>
              <!-- CNI Verso -->
              <div class="doc-item">
                <p class="doc-item-label">CNI Verso <span class="required-star">*</span></p>
                <label class="doc-slot" :class="{ 'doc-slot--uploaded': primaryDocs.cniVerso.file, 'doc-slot--error': !!docErrors['primary.cniVerso'] }">
                  <input type="file" class="doc-input" accept="image/*,.pdf" @change="handleFileUpload(primaryDocs.cniVerso, $event)" />
                  <template v-if="!primaryDocs.cniVerso.file">
                    <span class="doc-slot-icon">🪪</span>
                    <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                  </template>
                  <template v-else>
                    <span class="doc-done-icon">✅</span>
                    <div class="doc-file-info">
                      <span class="doc-filename">{{ primaryDocs.cniVerso.name }}</span>
                      <span class="doc-filesize">{{ formatBytes(primaryDocs.cniVerso.size) }}</span>
                    </div>
                    <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(primaryDocs.cniVerso, $event)">✕</button>
                  </template>
                </label>
                <p v-if="docErrors['primary.cniVerso']" class="doc-error">{{ docErrors['primary.cniVerso'] }}</p>
              </div>
              <!-- Photo numérique -->
              <div class="doc-item">
                <p class="doc-item-label">Photo numérique <span class="required-star">*</span></p>
                <label class="doc-slot" :class="{ 'doc-slot--uploaded': primaryDocs.photo.file, 'doc-slot--error': !!docErrors['primary.photo'] }">
                  <input type="file" class="doc-input" accept="image/*" @change="handleFileUpload(primaryDocs.photo, $event)" />
                  <template v-if="!primaryDocs.photo.file">
                    <span class="doc-slot-icon">📷</span>
                    <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                  </template>
                  <template v-else>
                    <span class="doc-done-icon">✅</span>
                    <div class="doc-file-info">
                      <span class="doc-filename">{{ primaryDocs.photo.name }}</span>
                      <span class="doc-filesize">{{ formatBytes(primaryDocs.photo.size) }}</span>
                    </div>
                    <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(primaryDocs.photo, $event)">✕</button>
                  </template>
                </label>
                <p v-if="docErrors['primary.photo']" class="doc-error">{{ docErrors['primary.photo'] }}</p>
              </div>
            </div>
          </section>

          <!-- ── Conjoint(e) ────────────────────────────────────────────── -->
          <template v-if="coverageType === 'duo' || coverageType === 'famille'">
            <div class="form-divider" />
            <section class="form-section">
              <div class="form-section-header">
                <span class="form-section-icon" style="color:#F59E0B">👫</span>
                <div>
                  <h2 class="form-section-title">Conjoint(e)</h2>
                  <p class="form-section-sub">{{ healthSpouse.name || 'Conjoint(e)' }}</p>
                </div>
              </div>
              <div class="docs-grid docs-grid--adult">
                <div class="doc-item">
                  <p class="doc-item-label">CNI Recto <span class="required-star">*</span></p>
                  <label class="doc-slot" :class="{ 'doc-slot--uploaded': spouseDocs.cniRecto.file, 'doc-slot--error': !!docErrors['spouse.cniRecto'] }">
                    <input type="file" class="doc-input" accept="image/*,.pdf" @change="handleFileUpload(spouseDocs.cniRecto, $event)" />
                    <template v-if="!spouseDocs.cniRecto.file">
                      <span class="doc-slot-icon">🪪</span>
                      <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                    </template>
                    <template v-else>
                      <span class="doc-done-icon">✅</span>
                      <div class="doc-file-info"><span class="doc-filename">{{ spouseDocs.cniRecto.name }}</span><span class="doc-filesize">{{ formatBytes(spouseDocs.cniRecto.size) }}</span></div>
                      <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(spouseDocs.cniRecto, $event)">✕</button>
                    </template>
                  </label>
                  <p v-if="docErrors['spouse.cniRecto']" class="doc-error">{{ docErrors['spouse.cniRecto'] }}</p>
                </div>
                <div class="doc-item">
                  <p class="doc-item-label">CNI Verso <span class="required-star">*</span></p>
                  <label class="doc-slot" :class="{ 'doc-slot--uploaded': spouseDocs.cniVerso.file, 'doc-slot--error': !!docErrors['spouse.cniVerso'] }">
                    <input type="file" class="doc-input" accept="image/*,.pdf" @change="handleFileUpload(spouseDocs.cniVerso, $event)" />
                    <template v-if="!spouseDocs.cniVerso.file">
                      <span class="doc-slot-icon">🪪</span>
                      <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                    </template>
                    <template v-else>
                      <span class="doc-done-icon">✅</span>
                      <div class="doc-file-info"><span class="doc-filename">{{ spouseDocs.cniVerso.name }}</span><span class="doc-filesize">{{ formatBytes(spouseDocs.cniVerso.size) }}</span></div>
                      <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(spouseDocs.cniVerso, $event)">✕</button>
                    </template>
                  </label>
                  <p v-if="docErrors['spouse.cniVerso']" class="doc-error">{{ docErrors['spouse.cniVerso'] }}</p>
                </div>
                <div class="doc-item">
                  <p class="doc-item-label">Photo numérique <span class="required-star">*</span></p>
                  <label class="doc-slot" :class="{ 'doc-slot--uploaded': spouseDocs.photo.file, 'doc-slot--error': !!docErrors['spouse.photo'] }">
                    <input type="file" class="doc-input" accept="image/*" @change="handleFileUpload(spouseDocs.photo, $event)" />
                    <template v-if="!spouseDocs.photo.file">
                      <span class="doc-slot-icon">📷</span>
                      <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                    </template>
                    <template v-else>
                      <span class="doc-done-icon">✅</span>
                      <div class="doc-file-info"><span class="doc-filename">{{ spouseDocs.photo.name }}</span><span class="doc-filesize">{{ formatBytes(spouseDocs.photo.size) }}</span></div>
                      <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(spouseDocs.photo, $event)">✕</button>
                    </template>
                  </label>
                  <p v-if="docErrors['spouse.photo']" class="doc-error">{{ docErrors['spouse.photo'] }}</p>
                </div>
              </div>
            </section>
          </template>

          <!-- ── Enfants (Famille) ──────────────────────────────────────── -->
          <template v-if="coverageType === 'famille'">
            <template v-for="(child, idx) in healthChildren" :key="`cdoc-${idx}`">
              <div class="form-divider" />
              <section class="form-section">
                <div class="form-section-header">
                  <span class="form-section-icon">{{ ['👦','👧','🧒'][idx] }}</span>
                  <div>
                    <h2 class="form-section-title">Enfant {{ idx + 1 }}</h2>
                    <p class="form-section-sub">{{ child.name || `Enfant ${idx + 1}` }}</p>
                  </div>
                </div>
                <div class="docs-grid docs-grid--child">
                  <div class="doc-item">
                    <p class="doc-item-label">Extrait de naissance <span class="required-star">*</span></p>
                    <label class="doc-slot" :class="{ 'doc-slot--uploaded': childrenDocs[idx]?.birthCert.file, 'doc-slot--error': !!docErrors[`child${idx}.birthCert`] }">
                      <input type="file" class="doc-input" accept="image/*,.pdf" @change="handleFileUpload(childrenDocs[idx].birthCert, $event)" />
                      <template v-if="!childrenDocs[idx]?.birthCert.file">
                        <span class="doc-slot-icon">📄</span>
                        <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                      </template>
                      <template v-else>
                        <span class="doc-done-icon">✅</span>
                        <div class="doc-file-info"><span class="doc-filename">{{ childrenDocs[idx].birthCert.name }}</span><span class="doc-filesize">{{ formatBytes(childrenDocs[idx].birthCert.size) }}</span></div>
                        <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(childrenDocs[idx].birthCert, $event)">✕</button>
                      </template>
                    </label>
                    <p v-if="docErrors[`child${idx}.birthCert`]" class="doc-error">{{ docErrors[`child${idx}.birthCert`] }}</p>
                  </div>
                  <div class="doc-item">
                    <p class="doc-item-label">Photo numérique <span class="required-star">*</span></p>
                    <label class="doc-slot" :class="{ 'doc-slot--uploaded': childrenDocs[idx]?.photo.file, 'doc-slot--error': !!docErrors[`child${idx}.photo`] }">
                      <input type="file" class="doc-input" accept="image/*" @change="handleFileUpload(childrenDocs[idx].photo, $event)" />
                      <template v-if="!childrenDocs[idx]?.photo.file">
                        <span class="doc-slot-icon">📷</span>
                        <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                      </template>
                      <template v-else>
                        <span class="doc-done-icon">✅</span>
                        <div class="doc-file-info"><span class="doc-filename">{{ childrenDocs[idx].photo.name }}</span><span class="doc-filesize">{{ formatBytes(childrenDocs[idx].photo.size) }}</span></div>
                        <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(childrenDocs[idx].photo, $event)">✕</button>
                      </template>
                    </label>
                    <p v-if="docErrors[`child${idx}.photo`]" class="doc-error">{{ docErrors[`child${idx}.photo`] }}</p>
                  </div>
                </div>
              </section>
            </template>
          </template>

          <!-- ── Enfants supplémentaires ────────────────────────────────── -->
          <template v-for="(child, idx) in extraChildren" :key="`edoc-${idx}`">
            <div class="form-divider" />
            <section class="form-section form-section--extra">
              <div class="form-section-header">
                <span class="form-section-icon">👶</span>
                <div>
                  <h2 class="form-section-title">Enfant supplémentaire {{ idx + 1 }}</h2>
                  <p class="form-section-sub">{{ child.name || `Enfant supplémentaire ${idx + 1}` }}</p>
                </div>
              </div>
              <div class="docs-grid docs-grid--child">
                <div class="doc-item">
                  <p class="doc-item-label">Extrait de naissance <span class="required-star">*</span></p>
                  <label class="doc-slot" :class="{ 'doc-slot--uploaded': extraChildrenDocs[idx]?.birthCert.file, 'doc-slot--error': !!docErrors[`extra${idx}.birthCert`] }">
                    <input type="file" class="doc-input" accept="image/*,.pdf" @change="handleFileUpload(extraChildrenDocs[idx].birthCert, $event)" />
                    <template v-if="!extraChildrenDocs[idx]?.birthCert.file">
                      <span class="doc-slot-icon">📄</span>
                      <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                    </template>
                    <template v-else>
                      <span class="doc-done-icon">✅</span>
                      <div class="doc-file-info"><span class="doc-filename">{{ extraChildrenDocs[idx].birthCert.name }}</span><span class="doc-filesize">{{ formatBytes(extraChildrenDocs[idx].birthCert.size) }}</span></div>
                      <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(extraChildrenDocs[idx].birthCert, $event)">✕</button>
                    </template>
                  </label>
                  <p v-if="docErrors[`extra${idx}.birthCert`]" class="doc-error">{{ docErrors[`extra${idx}.birthCert`] }}</p>
                </div>
                <div class="doc-item">
                  <p class="doc-item-label">Photo numérique <span class="required-star">*</span></p>
                  <label class="doc-slot" :class="{ 'doc-slot--uploaded': extraChildrenDocs[idx]?.photo.file, 'doc-slot--error': !!docErrors[`extra${idx}.photo`] }">
                    <input type="file" class="doc-input" accept="image/*" @change="handleFileUpload(extraChildrenDocs[idx].photo, $event)" />
                    <template v-if="!extraChildrenDocs[idx]?.photo.file">
                      <span class="doc-slot-icon">📷</span>
                      <span class="doc-slot-hint">Cliquer pour sélectionner</span>
                    </template>
                    <template v-else>
                      <span class="doc-done-icon">✅</span>
                      <div class="doc-file-info"><span class="doc-filename">{{ extraChildrenDocs[idx].photo.name }}</span><span class="doc-filesize">{{ formatBytes(extraChildrenDocs[idx].photo.size) }}</span></div>
                      <button type="button" class="doc-clear" @click.stop.prevent="clearDoc(extraChildrenDocs[idx].photo, $event)">✕</button>
                    </template>
                  </label>
                  <p v-if="docErrors[`extra${idx}.photo`]" class="doc-error">{{ docErrors[`extra${idx}.photo`] }}</p>
                </div>
              </div>
            </section>
          </template>

          <!-- CTA -->
          <div class="form-actions">
            <SButton variant="outline" @click="goToStep('info')">← Retour aux informations</SButton>
            <SButton variant="primary" size="lg" @click="goFromDocuments" :icon-right="'→'">
              Continuer vers le questionnaire
            </SButton>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE SANTÉ — Questionnaire d'assurabilité (RelaxSanté)          -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'health'" class="step-content">
        <div class="recap-wrapper">
          <HealthRiskResult
            v-if="riskAssessment"
            :assessment="riskAssessment"
            @back="retakeQuestionnaire"
            @proceed="afterHealthAssessment"
          />
          <HealthRiskQuestionnaire
            v-else-if="formula"
            :product-slug="formula.product.slug"
            :persons="healthPersonsList"
            @submit="onHealthSubmit"
            @cancel="currentStep = currentStep - 1"
          />
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE 2 — Récapitulatif                                           -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'recap'" class="step-content">
        <div class="recap-wrapper">
          <h2 class="recap-title">Récapitulatif de votre souscription</h2>
          <p class="recap-subtitle">Vérifiez vos informations avant de procéder au paiement</p>

          <!-- Formule choisie -->
          <div class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">🛡️</span>
              <h3 class="recap-card-title">Formule choisie</h3>
            </div>
            <div class="recap-rows">
              <div class="recap-row">
                <span class="recap-row-label">Produit</span>
                <span class="recap-row-value">{{ formula.product.name }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Formule</span>
                <span class="recap-row-value font-bold">{{ formula.name }}</span>
              </div>
              <div v-if="!isHealthProduct" class="recap-row">
                <span class="recap-row-label">Classe de risque</span>
                <span class="recap-row-value">Classe {{ form.activityClass }}</span>
              </div>
              <div v-if="isHealthProduct" class="recap-row">
                <span class="recap-row-label">Couverture</span>
                <span class="recap-row-value">{{ { '1': 'Individuelle', '2': 'Duo', '3': 'Famille' }[form.activityClass] ?? '—' }}</span>
              </div>
              <div v-if="isHealthProduct && selectedCatCodes.length > 0" class="recap-row recap-row--cats">
                <span class="recap-row-label">Garanties ({{ selectedCatCodes.length }}/9)</span>
                <span class="recap-row-value recap-cats-list">
                  <span
                    v-for="code in selectedCatCodes"
                    :key="code"
                    class="recap-cat-chip"
                  >{{ CAT_LABELS[code] ?? code }}</span>
                </span>
              </div>
              <div class="recap-row" v-if="form.option1">
                <span class="recap-row-label">Option Décès TC</span>
                <span class="recap-row-value">Incluse (+{{ formatFCFA(Number(formula.option1Surcharge)) }})</span>
              </div>
              <div class="recap-row" v-if="form.option2DailyAmount">
                <span class="recap-row-label">Indemnité Journalière</span>
                <span class="recap-row-value">{{ formatFCFA(form.option2DailyAmount) }}/jour incluse</span>
              </div>
              <div class="recap-row" v-if="isHealthProduct && extraChildren.length > 0">
                <span class="recap-row-label">Enfants supplémentaires</span>
                <span class="recap-row-value">
                  {{ extraChildren.length }} × {{ formatFCFA(extraChildPrice) }}
                  = +{{ formatFCFA(extraChildren.length * extraChildPrice) }}
                </span>
              </div>
              <div class="recap-row recap-row--total">
                <span class="recap-row-label">Prime annuelle</span>
                <span class="recap-row-value recap-total-amount">
                  {{ formatFCFA(totalPremium) }}
                  <small v-if="tariffRate < 100" class="recap-monthly-hint"> · Tarif {{ tariffRate }}% → {{ formatFCFA(effectivePremium) }}</small>
                </span>
              </div>
            </div>
          </div>

          <!-- Souscripteur -->
          <div class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">👤</span>
              <h3 class="recap-card-title">Souscripteur</h3>
            </div>
            <div class="recap-rows">
              <div class="recap-row">
                <span class="recap-row-label">Nom</span>
                <span class="recap-row-value">{{ form.subscriberName }}</span>
              </div>
              <div class="recap-row">
                <span class="recap-row-label">Téléphone</span>
                <span class="recap-row-value">{{ form.subscriberPhone }}</span>
              </div>
            </div>
          </div>

          <!-- ── Assuré + Bénéficiaire (non-santé) ──────────────────────────── -->
          <template v-if="!isHealthProduct">
            <div class="recap-card">
              <div class="recap-card-header">
                <span class="recap-card-icon">🛡️</span>
                <h3 class="recap-card-title">Assuré</h3>
              </div>
              <div class="recap-rows">
                <div class="recap-row"><span class="recap-row-label">Nom</span><span class="recap-row-value">{{ form.insuredName }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Téléphone</span><span class="recap-row-value">{{ form.insuredPhone }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Date de naissance</span><span class="recap-row-value">{{ formatDate(form.insuredBirthDate) }}</span></div>
                <div class="recap-row"><span class="recap-row-label">CNI</span><span class="recap-row-value">{{ form.insuredCniNumber }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Profession</span><span class="recap-row-value">{{ form.activityType }}</span></div>
              </div>
            </div>
            <div class="recap-card">
              <div class="recap-card-header">
                <span class="recap-card-icon">🤝</span>
                <h3 class="recap-card-title">Bénéficiaire</h3>
              </div>
              <div class="recap-rows">
                <div class="recap-row"><span class="recap-row-label">Nom</span><span class="recap-row-value">{{ form.beneficiaryName }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Téléphone</span><span class="recap-row-value">{{ form.beneficiaryPhone }}</span></div>
              </div>
            </div>
          </template>

          <!-- ── Assurés santé ──────────────────────────────────────────────── -->
          <template v-else>
            <!-- Assuré principal -->
            <div class="recap-card">
              <div class="recap-card-header">
                <span class="recap-card-icon">🛡️</span>
                <h3 class="recap-card-title">Assuré principal</h3>
              </div>
              <div class="recap-rows">
                <div class="recap-row"><span class="recap-row-label">Nom</span><span class="recap-row-value">{{ healthPrimary.name }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Profession</span><span class="recap-row-value">{{ healthPrimary.profession }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Résidence</span><span class="recap-row-value">{{ healthPrimary.address }}</span></div>
                <div v-if="healthPrimary.cmuNumber" class="recap-row"><span class="recap-row-label">N° CMU</span><span class="recap-row-value">{{ healthPrimary.cmuNumber }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Téléphone</span><span class="recap-row-value">{{ healthPrimary.phone }}</span></div>
                <div v-if="healthPrimary.email" class="recap-row"><span class="recap-row-label">Email</span><span class="recap-row-value">{{ healthPrimary.email }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Sexe</span><span class="recap-row-value">{{ healthPrimary.gender === 'M' ? 'Homme' : 'Femme' }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Situation matrimoniale</span><span class="recap-row-value">{{ healthPrimary.maritalStatus }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Poids / Taille</span><span class="recap-row-value">{{ healthPrimary.weight }} kg / {{ healthPrimary.height }} cm</span></div>
                <div class="recap-row"><span class="recap-row-label">Date de naissance</span><span class="recap-row-value">{{ formatDate(healthPrimary.birthDate) }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Tension artérielle</span><span class="recap-row-value">{{ healthPrimary.bloodPressure }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Groupe sanguin</span><span class="recap-row-value">{{ healthPrimary.bloodGroup }}</span></div>
              </div>
            </div>

            <!-- Conjoint(e) -->
            <div v-if="coverageType === 'duo' || coverageType === 'famille'" class="recap-card">
              <div class="recap-card-header">
                <span class="recap-card-icon">👫</span>
                <h3 class="recap-card-title">Conjoint(e)</h3>
              </div>
              <div class="recap-rows">
                <div class="recap-row"><span class="recap-row-label">Nom</span><span class="recap-row-value">{{ healthSpouse.name }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Profession</span><span class="recap-row-value">{{ healthSpouse.profession }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Résidence</span><span class="recap-row-value">{{ healthSpouse.address }}</span></div>
                <div v-if="healthSpouse.cmuNumber" class="recap-row"><span class="recap-row-label">N° CMU</span><span class="recap-row-value">{{ healthSpouse.cmuNumber }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Téléphone</span><span class="recap-row-value">{{ healthSpouse.phone }}</span></div>
                <div v-if="healthSpouse.email" class="recap-row"><span class="recap-row-label">Email</span><span class="recap-row-value">{{ healthSpouse.email }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Sexe</span><span class="recap-row-value">{{ healthSpouse.gender === 'M' ? 'Homme' : 'Femme' }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Situation matrimoniale</span><span class="recap-row-value">{{ healthSpouse.maritalStatus }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Poids / Taille</span><span class="recap-row-value">{{ healthSpouse.weight }} kg / {{ healthSpouse.height }} cm</span></div>
                <div class="recap-row"><span class="recap-row-label">Date de naissance</span><span class="recap-row-value">{{ formatDate(healthSpouse.birthDate) }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Tension artérielle</span><span class="recap-row-value">{{ healthSpouse.bloodPressure }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Groupe sanguin</span><span class="recap-row-value">{{ healthSpouse.bloodGroup }}</span></div>
              </div>
            </div>

            <!-- Enfants -->
            <template v-if="coverageType === 'famille'">
              <div v-for="(child, idx) in healthChildren" :key="idx" class="recap-card">
                <div class="recap-card-header">
                  <span class="recap-card-icon">{{ ['👦','👧','🧒'][idx] }}</span>
                  <h3 class="recap-card-title">Enfant {{ idx + 1 }}</h3>
                </div>
                <div class="recap-rows">
                  <div class="recap-row"><span class="recap-row-label">Nom</span><span class="recap-row-value">{{ child.name }}</span></div>
                  <div v-if="child.profession" class="recap-row"><span class="recap-row-label">Scolarité / Profession</span><span class="recap-row-value">{{ child.profession }}</span></div>
                  <div v-if="child.cmuNumber" class="recap-row"><span class="recap-row-label">N° CMU</span><span class="recap-row-value">{{ child.cmuNumber }}</span></div>
                  <div v-if="child.phone" class="recap-row"><span class="recap-row-label">Téléphone</span><span class="recap-row-value">{{ child.phone }}</span></div>
                  <div class="recap-row"><span class="recap-row-label">Sexe</span><span class="recap-row-value">{{ child.gender === 'M' ? 'Garçon' : 'Fille' }}</span></div>
                  <div class="recap-row"><span class="recap-row-label">Date de naissance</span><span class="recap-row-value">{{ formatDate(child.birthDate) }}</span></div>
                </div>
              </div>
            </template>

            <!-- Enfants supplémentaires -->
            <div v-for="(child, idx) in extraChildren" :key="`extra-${idx}`" class="recap-card">
              <div class="recap-card-header">
                <span class="recap-card-icon">👶</span>
                <h3 class="recap-card-title">Enfant supplémentaire {{ idx + 1 }}</h3>
              </div>
              <div class="recap-rows">
                <div class="recap-row"><span class="recap-row-label">Nom</span><span class="recap-row-value">{{ child.name }}</span></div>
                <div v-if="child.profession" class="recap-row"><span class="recap-row-label">Scolarité / Profession</span><span class="recap-row-value">{{ child.profession }}</span></div>
                <div v-if="child.cmuNumber" class="recap-row"><span class="recap-row-label">N° CMU</span><span class="recap-row-value">{{ child.cmuNumber }}</span></div>
                <div v-if="child.phone" class="recap-row"><span class="recap-row-label">Téléphone</span><span class="recap-row-value">{{ child.phone }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Sexe</span><span class="recap-row-value">{{ child.gender === 'M' ? 'Garçon' : 'Fille' }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Date de naissance</span><span class="recap-row-value">{{ formatDate(child.birthDate) }}</span></div>
                <div class="recap-row"><span class="recap-row-label">Surprime</span><span class="recap-row-value">+{{ formatFCFA(extraChildPrice) }}/an</span></div>
              </div>
            </div>
          </template>

          <!-- Évaluation médicale (produits santé) -->
          <div v-if="isHealthProduct && riskAssessment" class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">🩺</span>
              <h3 class="recap-card-title">Évaluation médicale</h3>
            </div>
            <div class="recap-rows">
              <div class="recap-row">
                <span class="recap-row-label">Niveau de risque</span>
                <span class="recap-row-value font-bold">
                  {{ riskAssessment.level }}/5 — {{ riskAssessment.label }}
                </span>
              </div>
              <div class="recap-row recap-row--stack" v-if="declaredPathologies.length === 0">
                <span class="recap-row-label">Pathologies déclarées</span>
                <span class="recap-row-value">Aucune</span>
              </div>
              <template v-else>
                <div class="recap-row recap-row--stack">
                  <span class="recap-row-label">Pathologies déclarées</span>
                </div>
                <div class="pathology-list">
                  <div
                    v-for="code in Object.keys(pathologyAssignments).length > 0
                              ? Object.keys(pathologyAssignments)
                              : declaredPathologies"
                    :key="code"
                    class="pathology-item"
                  >
                    <span class="pathology-code">{{ code }}</span>
                    <div class="pathology-persons" v-if="(pathologyAssignments[code]?.length ?? 0) > 0">
                      <span
                        v-for="pid in pathologyAssignments[code]"
                        :key="pid"
                        class="pathology-person-chip"
                        :style="{ background: personById(pid)?.color ?? '#9CA3AF' }"
                      >
                        {{ personById(pid)?.label ?? pid }}
                      </span>
                    </div>
                  </div>
                </div>
              </template>
              <div v-if="riskAssessment.requiresReview" class="recap-row">
                <span class="recap-row-label">Statut souscription</span>
                <span class="recap-row-value" style="color: #B45309; font-weight: 600;">
                  En attente de validation médicale
                </span>
              </div>
            </div>
          </div>

          <!-- Mode de paiement -->
          <div class="recap-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">💳</span>
              <h3 class="recap-card-title">Mode de paiement</h3>
            </div>
            <!-- Badge tarif si remise applicable -->
            <div v-if="tariffRate < 100" class="pm-tariff-notice">
              <span class="pm-tariff-badge">Tarif {{ tariffRate }}%</span>
              Votre prime effective est de <strong>{{ formatFCFA(effectivePremium) }}</strong>
              au lieu de {{ formatFCFA(totalPremium) }}
              <span class="pm-tariff-save">(−{{ formatFCFA(totalPremium - effectivePremium) }})</span>
            </div>

            <div class="pm-options">
              <!-- En une seule fois -->
              <button
                type="button"
                class="pm-card"
                :class="{ 'pm-card--active': paymentMode === 'once' }"
                @click="paymentMode = 'once'"
              >
                <span class="pm-radio" :class="{ 'pm-radio--on': paymentMode === 'once' }"></span>
                <div class="pm-info">
                  <span class="pm-label">En une seule fois</span>
                  <span class="pm-amount">{{ formatFCFA(effectivePremium) }}</span>
                  <span class="pm-freq">Paiement unique · valable 1 an</span>
                </div>
              </button>

              <!-- Paiement échelonné -->
              <button
                v-if="installmentMonthOptions.length > 0"
                type="button"
                class="pm-card pm-card--installment"
                :class="{ 'pm-card--active': paymentMode === 'installment' }"
                @click="paymentMode = 'installment'"
              >
                <span class="pm-radio" :class="{ 'pm-radio--on': paymentMode === 'installment' }"></span>
                <div class="pm-info">
                  <span class="pm-label">Paiement échelonné</span>
                  <span class="pm-amount">
                    {{ formatFCFA(upfrontAmount) }}
                    <small class="pm-per-month"> à la souscription ({{ upfrontPercent }}%)</small>
                  </span>
                  <span class="pm-freq">
                    Puis {{ formatFCFA(monthlyInstallment) }}/mois × {{ selectedInstallmentMonths }} mois
                    · Dernier versement le 05/12/2026
                  </span>

                  <!-- Détails affichés uniquement quand sélectionné -->
                  <template v-if="paymentMode === 'installment'">
                    <!-- Sélecteur du nombre de mois -->
                    <div class="pm-month-selector" @click.stop>
                      <span class="pm-month-label">Durée de remboursement :</span>
                      <div class="pm-month-options">
                        <button
                          v-for="mo in installmentMonthOptions"
                          :key="mo"
                          type="button"
                          class="pm-month-btn"
                          :class="{ 'pm-month-btn--active': selectedInstallmentMonths === mo }"
                          @click.stop="selectedInstallmentMonths = mo"
                        >{{ mo }} mois</button>
                      </div>
                    </div>

                    <!-- Tableau de ventilation -->
                    <table class="pm-breakdown">
                      <tr>
                        <td>Versement initial ({{ upfrontPercent }}%)</td>
                        <td class="pm-breakdown-val">{{ formatFCFA(upfrontAmount) }}</td>
                      </tr>
                      <tr>
                        <td>Solde à étaler sur {{ selectedInstallmentMonths }} mois</td>
                        <td class="pm-breakdown-val">{{ formatFCFA(remainingAmount) }}</td>
                      </tr>
                      <tr>
                        <td>Mensualité (arrondie)</td>
                        <td class="pm-breakdown-val">{{ formatFCFA(monthlyInstallment) }}/mois</td>
                      </tr>
                      <tr class="pm-breakdown-total">
                        <td>Total effectif</td>
                        <td class="pm-breakdown-val">{{ formatFCFA(effectivePremium) }}</td>
                      </tr>
                    </table>
                  </template>
                </div>
              </button>
            </div>
          </div>

          <!-- ── Signature du souscripteur ──────────────────────────────── -->
          <div class="recap-card sig-card">
            <div class="recap-card-header">
              <span class="recap-card-icon">✍️</span>
              <div>
                <h3 class="recap-card-title">Signature du souscripteur</h3>
                <p class="recap-card-sub">Signez dans le cadre ci-dessous pour confirmer votre souscription</p>
              </div>
            </div>

            <!-- Zone de dessin -->
            <div class="sig-canvas-wrapper" :class="{ 'sig-canvas-wrapper--filled': hasSignature, 'sig-canvas-wrapper--error': !!errors.signature && !hasSignature }">
              <canvas
                ref="signatureCanvas"
                class="sig-canvas"
                width="800"
                height="200"
                @mousedown="startDraw"
                @mousemove="onDraw"
                @mouseup="stopDraw"
                @mouseleave="stopDraw"
                @touchstart.prevent="startDraw"
                @touchmove.prevent="onDraw"
                @touchend="stopDraw"
              ></canvas>
              <span v-if="!hasSignature" class="sig-placeholder">Signez ici…</span>
            </div>

            <div class="sig-footer">
              <button type="button" class="sig-clear-btn" :disabled="!hasSignature" @click="clearSignature">
                ↺ Effacer
              </button>
              <span v-if="hasSignature" class="sig-done-badge">✓ Signature enregistrée</span>
            </div>

            <!-- Consentement -->
            <label class="sig-consent" :class="{ 'sig-consent--error': !!errors.signature && !consentSigned }">
              <input type="checkbox" v-model="consentSigned" class="sig-consent-cb" />
              <span>
                Je certifie l'exactitude des informations fournies et j'accepte les
                <a href="#" @click.prevent class="sig-consent-link">conditions générales de souscription</a>.
              </span>
            </label>

            <p v-if="errors.signature" class="hp-error" role="alert">{{ errors.signature }}</p>
          </div>

          <!-- Notice éligibilité -->
          <div class="eligibility-notice">
            <span class="eligibility-notice-icon">ℹ️</span>
            <p>
              Votre éligibilité sera vérifiée automatiquement en fonction de votre âge
              (conditions : 15–65 ans). En cas de non-éligibilité, votre dossier sera
              clôturé et aucun paiement ne sera demandé.
            </p>
          </div>

          <!-- CTA -->
          <div class="form-actions">
            <SButton variant="outline" @click="goToStep('info')">← Modifier</SButton>
            <SButton
              variant="primary"
              size="lg"
              @click="goToStep3"
              :loading="submitting"
              :disabled="!hasSignature || !consentSigned"
            >
              Procéder au paiement Wave →
            </SButton>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- ÉTAPE 3 — Paiement Wave                                           -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      <div v-if="currentStepKey === 'payment'" class="step-content">
        <div class="payment-wrapper">
          <div class="payment-card">
            <div class="payment-header">
              <img :src="waveLogo" alt="Wave" class="payment-logo" />
              <h2 class="payment-title">Paiement par Wave</h2>
              <p class="payment-subtitle">Vous allez être redirigé vers Wave CI pour finaliser votre paiement</p>
            </div>

            <!-- Erreur de paiement -->
            <div v-if="errors.wave" class="error-banner">
              <span class="error-icon">⚠️</span>
              <div class="error-content">
                <p class="error-title">Erreur de paiement</p>
                <p class="error-message">{{ errors.wave }}</p>
              </div>
            </div>

            <div class="payment-amount-box">
              <span class="payment-amount-label">Montant à payer</span>
              <span class="payment-amount">{{ formatFCFA(paymentAmount) }}</span>
              <span class="payment-amount-freq">{{ paymentFreqLabel }}</span>
              <span v-if="paymentMode === 'installment'" class="payment-monthly-note">
                Puis {{ formatFCFA(monthlyInstallment) }}/mois × {{ selectedInstallmentMonths }} mois
                · Dernier versement : 05/12/2026
              </span>
            </div>

            <div class="payment-steps-info">
              <div class="payment-step-info">
                <span class="payment-step-num">1</span>
                <span>Cliquez sur « Payer avec Wave »</span>
              </div>
              <div class="payment-step-info">
                <span class="payment-step-num">2</span>
                <span>Confirmez le paiement dans l'application Wave</span>
              </div>
              <div class="payment-step-info">
                <span class="payment-step-num">3</span>
                <span>Votre contrat est généré automatiquement</span>
              </div>
            </div>

            <div class="payment-phone-field">
              <SInput
                v-model="wavePhone"
                label="Numéro Wave"
                type="tel"
                placeholder="Ex : 07 00 00 00 00"
                :required="true"
                help-text="Le numéro Wave sur lequel le paiement sera initié"
                :error-message="errors.wavePhone"
              />
            </div>

            <div class="form-actions form-actions--centered">
              <SButton variant="outline" @click="goToStep('recap')" :disabled="submitting">← Retour</SButton>
              <SButton
                variant="primary"
                size="lg"
                :loading="submitting"
                @click="submitPayment"
                style="background: #1CB6FF; border-color: #1CB6FF;"
              >
                <span class="wave-btn-content">
                  <img :src="waveLogo" alt="" class="wave-btn-logo" />
                  <span>Payer {{ formatFCFA(paymentAmount) }} avec Wave</span>
                </span>
              </SButton>
            </div>

            <p class="payment-notice">
              🔒 Paiement sécurisé — Vos données sont protégées par Wave CI
            </p>
          </div>
        </div>
      </div>

    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import SInput from '@/components/ui/SInput.vue';
import SButton from '@/components/ui/SButton.vue';
import HealthRiskQuestionnaire from '@/components/products/HealthRiskQuestionnaire.vue';
import HealthRiskResult from '@/components/products/HealthRiskResult.vue';
import { productsService, formatFCFA } from '@/services/products.service';
import type { Formula, HealthRiskAssessment } from '@/services/products.service';
import api from '@/services/api';
import waveLogo from '@/assets/wave-logo.svg';

const route = useRoute();
const router = useRouter();

// ── State ─────────────────────────────────────────────────────────────────
const formula = ref<(Formula & { product: { id: string; slug: string; name: string; accentColor: string; category?: string } }) | null>(null);
const loading = ref(true);
const currentStep = ref(1);
const submitting = ref(false);
const wavePhone = ref('');
const paymentMode = ref<'once' | 'installment'>('once');
const installmentMonths = ref<number>(0); // initialisé par computé

// ── Signature numérique ───────────────────────────────────────────────────
const signatureCanvas = ref<HTMLCanvasElement | null>(null);
const signatureData   = ref('');
const isDrawing       = ref(false);
const consentSigned   = ref(false);
const hasSignature    = computed(() => signatureData.value !== '');

function _canvasPos(e: MouseEvent | TouchEvent, canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();
  const sx = canvas.width / rect.width;
  const sy = canvas.height / rect.height;
  const cx = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
  const cy = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
  return { x: (cx - rect.left) * sx, y: (cy - rect.top) * sy };
}

function startDraw(e: MouseEvent | TouchEvent) {
  if (!signatureCanvas.value) return;
  e.preventDefault();
  const ctx = signatureCanvas.value.getContext('2d')!;
  const { x, y } = _canvasPos(e, signatureCanvas.value);
  ctx.beginPath();
  ctx.moveTo(x, y);
  isDrawing.value = true;
}
function onDraw(e: MouseEvent | TouchEvent) {
  if (!isDrawing.value || !signatureCanvas.value) return;
  e.preventDefault();
  const ctx = signatureCanvas.value.getContext('2d')!;
  const { x, y } = _canvasPos(e, signatureCanvas.value);
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0f172a';
  ctx.lineTo(x, y);
  ctx.stroke();
}
function stopDraw() {
  if (!isDrawing.value || !signatureCanvas.value) return;
  isDrawing.value = false;
  signatureData.value = signatureCanvas.value.toDataURL();
}
function clearSignature() {
  if (!signatureCanvas.value) return;
  const ctx = signatureCanvas.value.getContext('2d')!;
  ctx.clearRect(0, 0, signatureCanvas.value.width, signatureCanvas.value.height);
  signatureData.value = '';
}

// Évaluation du risque santé (produits `category === 'health'` uniquement)
const riskAssessment = ref<HealthRiskAssessment | null>(null);
const declaredPathologies = ref<string[]>([]);

const isHealthProduct = computed(() => formula.value?.product?.category === 'health');

const coverageType = computed(() => {
  const cls = form.activityClass;
  if (cls === '2') return 'duo';
  if (cls === '3') return 'famille';
  return 'individuelle';
});

// ── Données assurés santé ──────────────────────────────────────────────────
const healthPrimary = reactive({ name: '', profession: '', address: '', cmuNumber: '', phone: '', gender: '', weight: '', height: '', birthDate: '', email: '', bloodPressure: '', bloodGroup: '', maritalStatus: '' });
const healthSpouse  = reactive({ name: '', profession: '', address: '', cmuNumber: '', phone: '', gender: '', weight: '', height: '', birthDate: '', email: '', bloodPressure: '', bloodGroup: '', maritalStatus: '' });
const healthChildren = reactive([
  { name: '', profession: '', address: '', cmuNumber: '', phone: '', gender: '', birthDate: '' },
  { name: '', profession: '', address: '', cmuNumber: '', phone: '', gender: '', birthDate: '' },
  { name: '', profession: '', address: '', cmuNumber: '', phone: '', gender: '', birthDate: '' },
]);
// Enfants supplémentaires ajoutés par le client (+52 000 F CFA/an chacun)
type ExtraChild = { name: string; profession: string; address: string; cmuNumber: string; phone: string; gender: string; birthDate: string };
const extraChildren = reactive<ExtraChild[]>([]);
const healthErrors = reactive<Record<string, string>>({});

// Attributions pathologie → personnes (remplies après le questionnaire)
const pathologyAssignments = ref<Record<string, string[]>>({});

// ── Documents à fournir (étape santé) ────────────────────────────────────
type DocFile = { file: File | null; name: string; size: number };
const emptyDoc = (): DocFile => ({ file: null, name: '', size: 0 });

const primaryDocs = reactive({
  cniRecto: emptyDoc(), cniVerso: emptyDoc(), photo: emptyDoc(),
});
const spouseDocs = reactive({
  cniRecto: emptyDoc(), cniVerso: emptyDoc(), photo: emptyDoc(),
});
const childrenDocs = reactive<Array<{ birthCert: DocFile; photo: DocFile }>>([
  { birthCert: emptyDoc(), photo: emptyDoc() },
  { birthCert: emptyDoc(), photo: emptyDoc() },
  { birthCert: emptyDoc(), photo: emptyDoc() },
]);
const extraChildrenDocs = reactive<Array<{ birthCert: DocFile; photo: DocFile }>>([]);
const docErrors = reactive<Record<string, string>>({});

// URLs retournées par le serveur après upload (clé = identifiant du slot)
const uploadedDocUrls = reactive<Record<string, string>>({});

/** Téléverse un seul fichier et stocke son URL dans uploadedDocUrls */
async function uploadDocFile(slot: DocFile, key: string): Promise<void> {
  if (!slot?.file) return;
  const fd = new FormData();
  fd.append('file', slot.file);
  try {
    const res: any = await api.post('/subscriptions/upload-doc', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const url: string = res.data?.data?.url ?? res.data?.url ?? '';
    if (url) uploadedDocUrls[key] = url;
  } catch {
    // L'upload d'un document ne bloque pas la souscription
  }
}

/** Téléverse tous les documents en parallèle avant l'envoi du payload */
async function uploadAllDocuments(): Promise<void> {
  const tasks: Promise<void>[] = [
    uploadDocFile(primaryDocs.cniRecto, 'primary.cniRecto'),
    uploadDocFile(primaryDocs.cniVerso, 'primary.cniVerso'),
    uploadDocFile(primaryDocs.photo,    'primary.photo'),
  ];

  if (coverageType.value === 'duo' || coverageType.value === 'famille') {
    tasks.push(
      uploadDocFile(spouseDocs.cniRecto, 'spouse.cniRecto'),
      uploadDocFile(spouseDocs.cniVerso, 'spouse.cniVerso'),
      uploadDocFile(spouseDocs.photo,    'spouse.photo'),
    );
  }

  if (coverageType.value === 'famille') {
    healthChildren.forEach((_, idx) => {
      tasks.push(
        uploadDocFile(childrenDocs[idx]?.birthCert, `child${idx}.birthCert`),
        uploadDocFile(childrenDocs[idx]?.photo,     `child${idx}.photo`),
      );
    });
  }

  extraChildren.forEach((_, idx) => {
    tasks.push(
      uploadDocFile(extraChildrenDocs[idx]?.birthCert, `extra${idx}.birthCert`),
      uploadDocFile(extraChildrenDocs[idx]?.photo,     `extra${idx}.photo`),
    );
  });

  await Promise.allSettled(tasks);
}

// ── Liste des personnes couvertes (avec couleur) pour le questionnaire ────
const PERSON_COLORS = {
  primary: '#14B8A6',   // teal
  spouse:  '#F59E0B',   // amber
  children: ['#3B82F6', '#EC4899', '#8B5CF6'] as string[], // blue / pink / violet
  extra:    ['#10B981', '#F97316', '#06B6D4', '#EAB308', '#D946EF', '#0EA5E9'] as string[],
};

const healthPersonsList = computed(() => {
  const list: Array<{ id: string; label: string; color: string; type: string }> = [];
  list.push({
    id: 'primary',
    label: 'Assuré principal',
    color: PERSON_COLORS.primary,
    type: 'principal',
  });
  if (coverageType.value === 'duo' || coverageType.value === 'famille') {
    list.push({
      id: 'spouse',
      label: 'Conjoint(e)',
      color: PERSON_COLORS.spouse,
      type: 'conjoint',
    });
  }
  if (coverageType.value === 'famille') {
    healthChildren.forEach((_c, i) => {
      list.push({
        id: `child${i}`,
        label: `Enfant ${i + 1}`,
        color: PERSON_COLORS.children[i] ?? '#6B7280',
        type: `enfant_${i + 1}`,
      });
    });
  }
  extraChildren.forEach((_c, i) => {
    list.push({
      id: `extra${i}`,
      label: `Enfant supp. ${i + 1}`,
      color: PERSON_COLORS.extra[i % PERSON_COLORS.extra.length],
      type: `enfant_supp_${i + 1}`,
    });
  });
  return list;
});

// Accès rapide au label/couleur d'une personne par son ID
function personById(id: string) {
  return healthPersonsList.value.find(p => p.id === id);
}

const steps = computed(() => {
  const base = [
    { key: 'info',    label: 'Informations' },
    { key: 'recap',   label: 'Récapitulatif' },
    { key: 'payment', label: 'Paiement' },
  ];
  if (isHealthProduct.value) {
    base.splice(1, 0, { key: 'documents', label: 'Documents' });
    base.splice(2, 0, { key: 'health',    label: 'Questionnaire santé' });
  }
  return base;
});

// Clé logique de l'étape courante (indépendante de la numérotation)
const currentStepKey = computed(() => steps.value[currentStep.value - 1]?.key ?? 'info');

// ── Formulaire ────────────────────────────────────────────────────────────
const form = reactive({
  // Souscripteur
  subscriberName: '',
  subscriberPhone: '',
  // Assuré
  insuredName: '',
  insuredPhone: '',
  insuredBirthDate: '',
  insuredCniNumber: '',
  activityType: '',
  activityClass: '' as string,
  // Bénéficiaire
  beneficiaryName: '',
  beneficiaryPhone: '',
  // Options
  option1: false,
  option2DailyAmount: null as number | null,
});

const errors = reactive<Record<string, string>>({});

// ── Classe d'activité passée depuis la page produit (query param) ─────────
const selectedClass = computed(() => form.activityClass || route.query.class as string || '');

// ── Catégories sélectionnées passées depuis ProductView (?cats=a,b,c) ─────
const selectedCatCodes = computed<string[]>(() => {
  const raw = route.query.cats as string | undefined;
  if (!raw) return [];
  return raw.split(',').filter(Boolean);
});

const CAT_LABELS: Record<string, string> = {
  'diagnostic':          'Diagnostic',
  'soins-ambulatoires':  'Soins ambulatoires',
  'hospit':              'Hospitalisation',
  'maternite':           'Maternité',
  'chirurgie':           'Chirurgies',
  'dentaire-ophtalmo':   'Dentisterie & Ophtalmologie',
  'maladies-chroniques': 'Maladies chroniques',
  'transport':           'Transports',
  'vaccins':             'Vaccins',
};

// ── Prix par enfant supplémentaire (produit santé) ────────────────────────
const extraChildPrice = computed(() => {
  if (!formula.value) return 52000;
  const grid = formula.value.pricingGrid as Record<string, number>;
  return grid['4'] ?? 52000;
});

// ── Calcul prime totale ───────────────────────────────────────────────────
const totalPremium = computed(() => {
  if (!formula.value || !form.activityClass) return 0;
  const cls = form.activityClass as '1' | '2' | '3' | '4';
  const grid = formula.value.pricingGrid as Record<string, number>;
  const basePrice = grid[cls] ?? 0;

  let total: number;
  if (isHealthProduct.value) {
    const count = selectedCatCodes.value.length;
    total = count === 0 || count === 9 ? basePrice : Math.round(count * basePrice / 9);
  } else {
    total = basePrice;
    if (form.option1 && formula.value.option1Surcharge) total += Number(formula.value.option1Surcharge);
    if (form.option2DailyAmount && formula.value.option2Surcharges) {
      const s = (formula.value.option2Surcharges as any[]).find(x => x.dailyAmount === form.option2DailyAmount);
      if (s) total += s.byClass[cls] ?? 0;
    }
  }

  if (isHealthProduct.value && extraChildren.length > 0) {
    total += extraChildPrice.value * extraChildren.length;
  }
  return total;
});

// ── Tarif échelonné selon la date de souscription ──────────────────────────
const _today = new Date();

function _getTariffRate(d: Date): number {
  if (d.getFullYear() !== 2026) return 100;
  const m = d.getMonth() + 1, day = d.getDate();
  if ((m === 3 && day >= 20) || m === 4) return 100;
  if (m === 5) return 90;
  if (m === 6) return 85;
  if (m === 7) return 80;
  if (m === 8 || m === 9) return 75;
  return 100;
}

function _getMonthOptions(d: Date): number[] {
  if (d.getFullYear() !== 2026) return [];
  const m = d.getMonth() + 1, day = d.getDate();
  if ((m === 3 && day >= 20) || m === 4) return [7, 8];
  if (m === 5 || m === 6) return [5, 6];
  if (m === 7 || m === 8) return [3, 4];
  if (m === 9 || m === 10) return [1, 2];
  return [];
}

const tariffRate          = computed(() => _getTariffRate(_today));
const installmentMonthOptions = computed(() => _getMonthOptions(_today));
const effectivePremium    = computed(() => Math.round(totalPremium.value * tariffRate.value / 100));

// Versement initial : 30% pour Individuelle (class '1'), 20% pour Duo/Famille
const upfrontPercent      = computed(() => form.activityClass === '1' ? 30 : 20);
const upfrontAmount       = computed(() => Math.round(effectivePremium.value * upfrontPercent.value / 100));
const remainingAmount     = computed(() => effectivePremium.value - upfrontAmount.value);

// Mensualité (arrondie au supérieur)
const selectedInstallmentMonths = computed({
  get: () => installmentMonths.value || installmentMonthOptions.value[0] || 1,
  set: (v: number) => { installmentMonths.value = v; },
});
const monthlyInstallment  = computed(() =>
  selectedInstallmentMonths.value > 0
    ? Math.ceil(remainingAmount.value / selectedInstallmentMonths.value)
    : 0,
);

const paymentAmount = computed(() =>
  paymentMode.value === 'installment' ? upfrontAmount.value : effectivePremium.value,
);
const paymentFreqLabel = computed(() =>
  paymentMode.value === 'installment'
    ? `Versement initial (${upfrontPercent.value}%)`
    : 'Prime annuelle',
);

const eligibilityNote = computed(() => {
  if (!form.insuredBirthDate) return 'Conditions : entre 15 et 65 ans';
  const age = Math.floor((Date.now() - new Date(form.insuredBirthDate).getTime()) / (365.25 * 24 * 3600 * 1000));
  if (age < 15 || age > 65) return `⚠️ ${age} ans — hors des conditions d'éligibilité (15–65 ans)`;
  return `✓ ${age} ans — éligible`;
});

// ── Helpers ───────────────────────────────────────────────────────────────
function formatDate(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

function toggleIJ(daily: number) {
  form.option2DailyAmount = form.option2DailyAmount === daily ? null : daily;
}

// ── Enfants supplémentaires ───────────────────────────────────────────────
function addExtraChild() {
  extraChildren.push({ name: '', profession: '', address: '', cmuNumber: '', phone: '', gender: '', birthDate: '' });
  extraChildrenDocs.push({ birthCert: emptyDoc(), photo: emptyDoc() });
}

function removeExtraChild(idx: number) {
  extraChildren.splice(idx, 1);
  extraChildrenDocs.splice(idx, 1);
  // Nettoyer les erreurs associées
  Object.keys(healthErrors).forEach(k => {
    if (k.startsWith('extra')) delete (healthErrors as any)[k];
  });
  Object.keys(docErrors).forEach(k => {
    if (k.startsWith('extra')) delete (docErrors as any)[k];
  });
}

// ── Masque de saisie tension artérielle (NNN/NN) ─────────────────────────
function onBpInput(event: Event, target: 'primary' | 'spouse') {
  const input = event.target as HTMLInputElement;
  let cleaned = input.value.replace(/[^\d/]/g, '');
  const slashIdx = cleaned.indexOf('/');

  if (slashIdx === -1) {
    cleaned = cleaned.slice(0, 3);
    if (cleaned.length === 3) cleaned += '/';
  } else {
    const sys = cleaned.slice(0, slashIdx).slice(0, 3);
    const dia = cleaned.slice(slashIdx + 1).replace(/\//g, '').slice(0, 3);
    cleaned = `${sys}/${dia}`;
  }

  input.value = cleaned;
  if (target === 'primary') healthPrimary.bloodPressure = cleaned;
  else healthSpouse.bloodPressure = cleaned;
}

// ── Helpers de validation médicale ───────────────────────────────────────
function validateWeight(val: string, prefix: string) {
  if (!val) { healthErrors[`${prefix}.weight`] = 'Poids requis'; return; }
  const n = parseFloat(val);
  if (isNaN(n) || !Number.isFinite(n)) { healthErrors[`${prefix}.weight`] = 'Poids invalide (ex : 70)'; return; }
  if (n < 30 || n > 200) healthErrors[`${prefix}.weight`] = 'Poids hors plage admissible (30 – 200 kg)';
}

function validateHeight(val: string, prefix: string) {
  if (!val) { healthErrors[`${prefix}.height`] = 'Taille requise'; return; }
  const n = parseFloat(val);
  if (isNaN(n) || !Number.isFinite(n)) { healthErrors[`${prefix}.height`] = 'Taille invalide (ex : 170)'; return; }
  if (n < 100 || n > 220) healthErrors[`${prefix}.height`] = 'Taille hors plage admissible (100 – 220 cm)';
}

function validateBloodPressure(val: string, prefix: string) {
  if (!val) { healthErrors[`${prefix}.bloodPressure`] = 'Tension artérielle requise'; return; }
  const match = val.trim().match(/^(\d{2,3})\/(\d{2,3})(\s*mmHg)?$/i);
  if (!match) {
    healthErrors[`${prefix}.bloodPressure`] = 'Format invalide — utilisez NNN/NN (ex : 120/80)';
    return;
  }
  const sys = parseInt(match[1], 10);
  const dia = parseInt(match[2], 10);
  if (sys < 70 || sys > 250) { healthErrors[`${prefix}.bloodPressure`] = 'Systolique hors plage (70 – 250 mmHg)'; return; }
  if (dia < 40 || dia > 150) { healthErrors[`${prefix}.bloodPressure`] = 'Diastolique hors plage (40 – 150 mmHg)'; return; }
  if (dia >= sys)             { healthErrors[`${prefix}.bloodPressure`] = 'La diastolique doit être inférieure à la systolique'; }
}

// ── Validation ────────────────────────────────────────────────────────────
function validateHealth(): boolean {
  Object.keys(healthErrors).forEach(k => delete (healthErrors as any)[k]);

  // Assuré principal (toujours requis)
  if (!healthPrimary.name)         healthErrors['primary.name']         = 'Nom requis';
  if (!healthPrimary.profession)   healthErrors['primary.profession']   = 'Profession requise';
  if (!healthPrimary.address)      healthErrors['primary.address']      = 'Lieu de résidence requis';
  if (!healthPrimary.phone)        healthErrors['primary.phone']        = 'Téléphone requis';
  // Email optionnel
  if (!healthPrimary.gender)       healthErrors['primary.gender']       = 'Sexe requis';
  validateWeight(healthPrimary.weight, 'primary');
  validateHeight(healthPrimary.height, 'primary');
  if (!healthPrimary.birthDate)    healthErrors['primary.birthDate']    = 'Date de naissance requise';
  validateBloodPressure(healthPrimary.bloodPressure, 'primary');
  if (!healthPrimary.bloodGroup)   healthErrors['primary.bloodGroup']   = 'Groupe sanguin requis';
  if (!healthPrimary.maritalStatus) healthErrors['primary.maritalStatus'] = 'Situation matrimoniale requise';
  // N° CMU : optionnel

  // Conjoint(e) (Duo + Famille)
  if (coverageType.value === 'duo' || coverageType.value === 'famille') {
    if (!healthSpouse.name)          healthErrors['spouse.name']          = 'Nom requis';
    if (!healthSpouse.profession)    healthErrors['spouse.profession']    = 'Profession requise';
    if (!healthSpouse.address)       healthErrors['spouse.address']       = 'Lieu de résidence requis';
    if (!healthSpouse.phone)         healthErrors['spouse.phone']         = 'Téléphone requis';
    // Email optionnel
    if (!healthSpouse.gender)        healthErrors['spouse.gender']        = 'Sexe requis';
    validateWeight(healthSpouse.weight, 'spouse');
    validateHeight(healthSpouse.height, 'spouse');
    if (!healthSpouse.birthDate)     healthErrors['spouse.birthDate']     = 'Date de naissance requise';
    validateBloodPressure(healthSpouse.bloodPressure, 'spouse');
    if (!healthSpouse.bloodGroup)    healthErrors['spouse.bloodGroup']    = 'Groupe sanguin requis';
    if (!healthSpouse.maritalStatus) healthErrors['spouse.maritalStatus'] = 'Situation matrimoniale requise';
    // N° CMU : optionnel
  }

  // Enfants (Famille uniquement) — CMU optionnel, adresse supprimée
  if (coverageType.value === 'famille') {
    healthChildren.forEach((child, idx) => {
      if (!child.name)      healthErrors[`child${idx}.name`]      = 'Nom requis';
      if (!child.gender)    healthErrors[`child${idx}.gender`]    = 'Sexe requis';
      if (!child.birthDate) healthErrors[`child${idx}.birthDate`] = 'Date de naissance requise';
    });
  }

  // Enfants supplémentaires — CMU optionnel, adresse supprimée
  extraChildren.forEach((child, idx) => {
    if (!child.name)      healthErrors[`extra${idx}.name`]      = 'Nom requis';
    if (!child.gender)    healthErrors[`extra${idx}.gender`]    = 'Sexe requis';
    if (!child.birthDate) healthErrors[`extra${idx}.birthDate`] = 'Date de naissance requise';
  });

  return Object.keys(healthErrors).length === 0;
}

function buildHealthPersons(): Record<string, any>[] {
  const u = uploadedDocUrls;
  const persons: Record<string, any>[] = [];

  persons.push({
    type: 'principal', ...healthPrimary,
    documents: {
      cniRecto: u['primary.cniRecto'] || null,
      cniVerso: u['primary.cniVerso'] || null,
      photo:    u['primary.photo']    || null,
    },
  });

  if (coverageType.value === 'duo' || coverageType.value === 'famille') {
    persons.push({
      type: 'conjoint', ...healthSpouse,
      documents: {
        cniRecto: u['spouse.cniRecto'] || null,
        cniVerso: u['spouse.cniVerso'] || null,
        photo:    u['spouse.photo']    || null,
      },
    });
  }

  if (coverageType.value === 'famille') {
    healthChildren.forEach((child, idx) => {
      persons.push({
        type: `enfant_${idx + 1}`, ...child,
        documents: {
          birthCert: u[`child${idx}.birthCert`] || null,
          photo:     u[`child${idx}.photo`]     || null,
        },
      });
    });
  }

  // Enfants supplémentaires (tous types de couverture)
  extraChildren.forEach((child, idx) => {
    persons.push({
      type: `enfant_supp_${idx + 1}`, ...child,
      documents: {
        birthCert: u[`extra${idx}.birthCert`] || null,
        photo:     u[`extra${idx}.photo`]     || null,
      },
    });
  });

  return persons;
}

function validate(): boolean {
  Object.keys(errors).forEach(k => delete (errors as any)[k]);
  if (!form.subscriberName)  errors['subscriberName']  = 'Nom du souscripteur requis';
  if (!form.subscriberPhone) errors['subscriberPhone'] = 'Téléphone du souscripteur requis';

  if (isHealthProduct.value) {
    const healthOk = validateHealth();
    return Object.keys(errors).length === 0 && healthOk;
  }

  // Produits non-santé
  if (!form.insuredName)      errors['insuredName']      = "Nom de l'assuré requis";
  if (!form.insuredPhone)     errors['insuredPhone']     = "Téléphone de l'assuré requis";
  if (!form.insuredBirthDate) errors['insuredBirthDate'] = 'Date de naissance requise';
  if (!form.insuredCniNumber) errors['insuredCniNumber'] = 'Numéro CNI requis';
  if (!form.activityType)     errors['activityType']     = 'Profession requise';
  if (!form.beneficiaryName)  errors['beneficiaryName']  = 'Nom du bénéficiaire requis';
  if (!form.beneficiaryPhone) errors['beneficiaryPhone'] = 'Téléphone du bénéficiaire requis';

  return Object.keys(errors).length === 0;
}

// ── Gestion des fichiers (documents) ─────────────────────────────────────
function handleFileUpload(slot: DocFile, event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  slot.file = file;
  slot.name = file.name;
  slot.size = file.size;
  input.value = ''; // permet de re-sélectionner le même fichier si besoin
}

function clearDoc(slot: DocFile, event?: MouseEvent) {
  event?.stopPropagation();
  event?.preventDefault();
  slot.file = null;
  slot.name = '';
  slot.size = 0;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' o';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' Ko';
  return (bytes / (1024 * 1024)).toFixed(1) + ' Mo';
}

function validateDocuments(): boolean {
  Object.keys(docErrors).forEach(k => delete (docErrors as any)[k]);

  if (!primaryDocs.cniRecto.file) docErrors['primary.cniRecto'] = 'CNI recto requis';
  if (!primaryDocs.cniVerso.file) docErrors['primary.cniVerso'] = 'CNI verso requis';
  if (!primaryDocs.photo.file)    docErrors['primary.photo']    = 'Photo requise';

  if (coverageType.value === 'duo' || coverageType.value === 'famille') {
    if (!spouseDocs.cniRecto.file) docErrors['spouse.cniRecto'] = 'CNI recto requis';
    if (!spouseDocs.cniVerso.file) docErrors['spouse.cniVerso'] = 'CNI verso requis';
    if (!spouseDocs.photo.file)    docErrors['spouse.photo']    = 'Photo requise';
  }

  if (coverageType.value === 'famille') {
    healthChildren.forEach((_c, idx) => {
      if (!childrenDocs[idx]?.birthCert.file) docErrors[`child${idx}.birthCert`] = 'Extrait de naissance requis';
      if (!childrenDocs[idx]?.photo.file)     docErrors[`child${idx}.photo`]     = 'Photo requise';
    });
  }

  extraChildren.forEach((_c, idx) => {
    if (!extraChildrenDocs[idx]?.birthCert.file) docErrors[`extra${idx}.birthCert`] = 'Extrait de naissance requis';
    if (!extraChildrenDocs[idx]?.photo.file)     docErrors[`extra${idx}.photo`]     = 'Photo requise';
  });

  return Object.keys(docErrors).length === 0;
}

function goFromDocuments() {
  if (!validateDocuments()) {
    document.querySelector('.doc-slot--error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  if (!riskAssessment.value) {
    goToStep('health');
  } else {
    goToStep('recap');
  }
}

function validateWavePhone(): boolean {
  if (!wavePhone.value) { errors['wavePhone'] = 'Numéro Wave requis'; return false; }
  return true;
}

// ── Navigation étapes ─────────────────────────────────────────────────────
function goToStep(key: 'info' | 'documents' | 'health' | 'recap' | 'payment') {
  const idx = steps.value.findIndex((s) => s.key === key);
  if (idx === -1) return;
  currentStep.value = idx + 1;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goToStep2() {
  if (!validate()) {
    document.querySelector('.s-input-wrapper--error, .field-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  // Pour les produits santé → étape Documents avant le questionnaire
  if (isHealthProduct.value) {
    goToStep('documents');
    return;
  }
  goToStep('recap');
}

async function goToStep3() {
  if (!hasSignature.value) {
    errors.signature = 'Veuillez signer avant de continuer.';
    document.querySelector('.sig-canvas-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  if (!consentSigned.value) {
    errors.signature = 'Vous devez accepter les conditions générales.';
    return;
  }
  errors.signature = '';
  submitting.value = true;
  await new Promise(r => setTimeout(r, 600));
  submitting.value = false;
  goToStep('payment');
}

// ── Handlers questionnaire santé ──────────────────────────────────────────
function onHealthSubmit(payload: {
  assessment: HealthRiskAssessment;
  pathologyCodes: string[];
  otherTexts?: Record<string, string>;
  pathologyAssignments?: Record<string, string[]>;
}) {
  riskAssessment.value = payload.assessment;
  declaredPathologies.value = payload.pathologyCodes.map(code => {
    const custom = payload.otherTexts?.[code];
    return custom ? `${code} (${custom})` : code;
  });
  pathologyAssignments.value = payload.pathologyAssignments ?? {};
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function retakeQuestionnaire() {
  riskAssessment.value = null;
  declaredPathologies.value = [];
  pathologyAssignments.value = {};
}

function afterHealthAssessment() {
  // Niveau 1-2 = souscription directe ; niveau 3-4 = workflow médecin-conseil (même parcours)
  // Niveau 5 : le bouton est désactivé, cette fonction ne sera pas appelée
  goToStep('recap');
}

async function submitPayment() {
  if (!validateWavePhone()) return;
  submitting.value = true;
  try {
    // Téléverser les documents avant d'envoyer le payload (produits santé)
    if (isHealthProduct.value) {
      await uploadAllDocuments();
    }

    // Construire le payload de souscription
    const payload: Record<string, any> = {
      formulaId: formula.value!.id,
      subscriberName: form.subscriberName,
      subscriberPhone: form.subscriberPhone,
      activityClass: form.activityClass,
      option1: form.option1,
      option2DailyAmount: form.option2DailyAmount,
      wavePhone: wavePhone.value,
      paymentMode: paymentMode.value,
      healthAssessment: riskAssessment.value || undefined,
      // Affiliation distributeur — transmis uniquement si présent
      ...(distributeurRef.value ? { distributeurRef: distributeurRef.value } : {}),
    };

    if (isHealthProduct.value) {
      payload['healthInsuredPersons'] = buildHealthPersons();
      payload['coverageType'] = coverageType.value;
      payload['pathologyAssignments'] = pathologyAssignments.value;
    } else {
      payload['insuredName']      = form.insuredName;
      payload['insuredPhone']     = form.insuredPhone;
      payload['insuredBirthDate'] = form.insuredBirthDate;
      payload['insuredCniNumber'] = form.insuredCniNumber;
      payload['activityType']     = form.activityType;
      payload['beneficiaryName']  = form.beneficiaryName;
      payload['beneficiaryPhone'] = form.beneficiaryPhone;
    }

    // Champs échelonnement
    if (paymentMode.value === 'installment') {
      payload['installmentCount'] = selectedInstallmentMonths.value;
      payload['signatureData']    = signatureData.value;
    }

    // Appel API pour créer la souscription
    const response = await productsService.createSubscription(payload);
    // Online  → axios response : response.data = { success, message, data: {...} }
    // Offline → objet simulé  : response       = { success, offline, data: {...} }
    const body: any = response;
    const result: any = body?.data?.data ?? body?.data ?? {};

    // Cas 1 — Souscription en attente de validation médicale (santé niveau 3-4)
    if (result.status === 'PENDING_MEDICAL_REVIEW') {
      alert(
        "Votre dossier a bien été enregistré et est en attente de validation médicale.\n" +
        "Vous serez contacté par notre médecin-conseil dans les prochains jours. " +
        "Aucun paiement ne sera débité avant validation.",
      );
      router.push('/');
      return;
    }

    // Cas 2 — Non éligible (âge hors limites)
    if (result.status === 'NOT_ELIGIBLE') {
      alert(
        "Votre dossier n'est pas éligible : " + (result.reason || 'critère d\'âge non respecté.'),
      );
      router.push('/');
      return;
    }

    // Cas 3 — Redirection Wave pour paiement
    if (result.waveRedirectUrl) {
      window.location.href = result.waveRedirectUrl;
    } else {
      errors['wave'] = 'Erreur : URL de paiement non reçue. Veuillez réessayer.';
      // Scroll vers le banner d'erreur pour que l'utilisateur le voie
      setTimeout(() => {
        document.querySelector('.error-banner')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
    }
  } catch (e: any) {
    // Erreur de paiement / création souscription — on garde le formulaire visible
    // et on affiche l'erreur dans le banner inline `errors.wave` (pas de page d'erreur globale).
    const message = e?.response?.data?.message
                 ?? e?.message
                 ?? 'Erreur lors de la création de la souscription. Veuillez réessayer.';
    errors['wave'] = message;
    setTimeout(() => {
      document.querySelector('.error-banner')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  } finally {
    submitting.value = false;
  }
}

// ── Init ──────────────────────────────────────────────────────────────────
// Code du distributeur affilié — lu depuis l'URL (?ref=CODE) en priorité,
// sessionStorage en fallback (cas où l'utilisateur revient en arrière)
const distributeurRef = ref<string | null>(null);

onMounted(async () => {
  // 1. URL en priorité (présent quand on vient de ProductView avec ref dans le lien)
  const refFromUrl = route.query.ref as string | undefined;
  if (refFromUrl) {
    distributeurRef.value = refFromUrl;
    // Synchroniser sessionStorage pour les navigations ultérieures
    sessionStorage.setItem('distributeurRef', refFromUrl);
  } else {
    // 2. Fallback sessionStorage (retour arrière, rafraîchissement de page…)
    distributeurRef.value = sessionStorage.getItem('distributeurRef');
  }

  try {
    const res = await productsService.getFormula(route.params.formulaId as string);
    formula.value = res.data;
    // Pré-remplir la classe depuis le query param (passé depuis ProductView)
    if (route.query.class) form.activityClass = route.query.class as string;
  } catch (e: any) {
    // Si la formule est introuvable, rediriger directement vers l'accueil
    // (pas de page d'erreur statique avec "Retour à l'accueil").
    console.warn('[SubscriptionView] Formule introuvable :', e?.message);
    router.replace('/');
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.subscription-page { background: var(--color-bg); min-height: 100vh; }

/* ── Hero ──────────────────────────────────────────────────────────────────── */
.sub-hero {
  background: linear-gradient(135deg, var(--color-primary) 0%, #003580 100%);
  padding: var(--space-8) var(--space-6);
}
.sub-hero-inner { max-width: 860px; margin: 0 auto; }
.btn-back { display: inline-flex; align-items: center; gap: 6px; color: rgba(255,255,255,0.7); text-decoration: none; font-size: var(--text-sm); font-weight: var(--font-semibold); margin-bottom: var(--space-5); transition: color .2s; }
.btn-back:hover { color: white; }
.sub-hero-content { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: var(--space-4); }
.sub-product-name { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-secondary); text-transform: uppercase; letter-spacing: .1em; display: block; margin-bottom: var(--space-1); }
.sub-formula-name { font-size: 1.75rem; font-weight: var(--font-bold); color: white; }
.sub-hero-actions { display: flex; align-items: stretch; gap: var(--space-3); flex-wrap: wrap; }
.sub-hero-price { background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2); border-radius: var(--radius-xl); padding: var(--space-4) var(--space-6); text-align: center; }
.sub-price-label { font-size: var(--text-xs); color: rgba(255,255,255,0.7); display: block; margin-bottom: 2px; }
.sub-price-amount { font-size: 1.5rem; font-weight: var(--font-bold); color: white; display: block; }
.sub-price-class { font-size: var(--text-xs); color: rgba(255,255,255,0.6); display: block; margin-top: 2px; }

/* Bouton « Ajouter un enfant » à côté de la carte Prime annuelle */
.btn-add-child {
  display: inline-flex; align-items: center; gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  background: white; color: #14B8A6;
  border: 2px solid white; border-radius: var(--radius-xl);
  cursor: pointer; font-family: inherit;
  font-size: var(--text-sm); font-weight: var(--font-bold);
  transition: all .15s; box-shadow: 0 2px 8px rgba(0,0,0,.08);
}
.btn-add-child:hover { background: #F0FDFA; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,.12); }
.btn-add-child:active { transform: translateY(0); }
.btn-add-child-plus {
  width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center;
  background: #14B8A6; color: white; border-radius: 50%;
  font-size: 1.25rem; font-weight: var(--font-bold); line-height: 1; flex-shrink: 0;
}
.btn-add-child-body { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.2; }
.btn-add-child-title { font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text); }
.btn-add-child-sub { font-size: var(--text-xs); font-weight: var(--font-semibold); color: #14B8A6; margin-top: 2px; }

/* ── Steps bar ─────────────────────────────────────────────────────────────── */
.steps-bar { background: var(--color-surface); border-bottom: 1px solid var(--color-border); padding: 0 var(--space-6); }
.steps-bar-inner { max-width: 860px; margin: 0 auto; display: flex; align-items: center; height: 56px; gap: 0; }
.step { display: flex; align-items: center; gap: var(--space-2); padding: 0 var(--space-5); height: 100%; font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text-secondary); border-bottom: 3px solid transparent; flex: 1; justify-content: center; }
.step.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
.step.done { color: #16A34A; }
.step-num { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: var(--font-bold); background: var(--color-border); color: var(--color-text-secondary); flex-shrink: 0; }
.step.active .step-num { background: var(--color-primary); color: white; }
.step.done .step-num { background: #22C55E; color: white; }

/* ── Content ───────────────────────────────────────────────────────────────── */
.step-content { padding: var(--space-10) var(--space-6); }
.form-wrapper, .recap-wrapper, .payment-wrapper { max-width: 860px; margin: 0 auto; }

/* ── Form sections ─────────────────────────────────────────────────────────── */
.form-section { margin-bottom: var(--space-8); }
.form-section-header { display: flex; align-items: flex-start; gap: var(--space-3); margin-bottom: var(--space-6); }
.form-section-icon { font-size: 1.5rem; flex-shrink: 0; margin-top: 2px; }
.form-section-title { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: 2px; }
.form-section-sub { font-size: var(--text-sm); color: var(--color-text-secondary); }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5); }
.input-full { grid-column: 1 / -1; }
.form-divider { height: 1px; background: var(--color-border); margin: var(--space-8) 0; }

/* Section enfant supplémentaire */
.form-section--extra {
  background: #F0FDFA;
  border: 1px solid #99F6E4;
  border-radius: var(--radius-xl);
  padding: var(--space-6);
}
.form-section-header--with-action {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}
.form-section-header-left { display: flex; align-items: flex-start; gap: var(--space-3); flex: 1; }
.btn-remove-child {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px;
  background: white; color: #DC2626;
  border: 1.5px solid #FECACA; border-radius: var(--radius-lg);
  cursor: pointer; font-family: inherit;
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  transition: all .15s; flex-shrink: 0;
}
.btn-remove-child:hover { background: #FEF2F2; border-color: #DC2626; }
.btn-remove-icon { font-size: 1rem; }


/* ── Gender selector + Custom selects (produits santé) ────────────────────────── */
.gender-field { display: flex; flex-direction: column; gap: var(--space-2); }
.hp-select-field { display: flex; flex-direction: column; gap: var(--space-2); }
.hp-label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.required-star { color: #EF4444; margin-left: 2px; }
.gender-btns { display: flex; gap: var(--space-3); }
.gender-btn {
  flex: 1; padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-border); border-radius: var(--radius-lg);
  background: var(--color-bg); cursor: pointer; font-family: inherit;
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-text-secondary); transition: all .15s;
}
.gender-btn:hover { border-color: var(--color-primary); color: var(--color-primary); }
.gender-btn--active { border-color: var(--color-primary); background: var(--color-primary-light); color: var(--color-primary); }
.hp-select {
  width: 100%;
  padding: 10px var(--space-4);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  font-family: inherit;
  font-size: var(--text-sm);
  color: var(--color-text);
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right var(--space-3) center;
  padding-right: 2.5rem;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
  height: 44px;
}
.hp-select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.12);
}
.hp-select option[value=""] { color: var(--color-text-secondary); }
.hp-error { font-size: var(--text-xs); color: #EF4444; margin-top: var(--space-1); }

/* ── Options ───────────────────────────────────────────────────────────────── */
.options-list { display: flex; flex-direction: column; gap: var(--space-4); }
.option-card { display: flex; align-items: flex-start; gap: var(--space-4); padding: var(--space-5); border: 2px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-surface); cursor: pointer; transition: all .15s; }
.option-card:hover { border-color: var(--color-primary); }
.option-card--active { border-color: var(--color-primary); background: var(--color-primary-light); }
.option-checkbox { width: 18px; height: 18px; accent-color: var(--color-primary); flex-shrink: 0; margin-top: 2px; }
.option-card-body { flex: 1; }
.option-card-title { font-size: var(--text-base); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: 4px; }
.option-card-desc { font-size: var(--text-sm); color: var(--color-text-secondary); line-height: 1.5; }
.option-card-price { font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-primary); white-space: nowrap; }
.option-card-group { padding: var(--space-5); border: 2px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-surface); }
.option-card-group-title { font-size: var(--text-base); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: 4px; }
.option-card-group-desc { font-size: var(--text-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4); }
.ij-options { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.ij-btn { padding: var(--space-3) var(--space-5); border: 2px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-bg); cursor: pointer; font-family: inherit; text-align: center; transition: all .15s; }
.ij-btn:hover { border-color: var(--color-primary); }
.ij-btn--active { border-color: var(--color-primary); background: var(--color-primary-light); }
.ij-daily { display: block; font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text); }
.ij-surcharge { display: block; font-size: var(--text-xs); color: var(--color-primary); margin-top: 2px; }

/* ── Form actions ──────────────────────────────────────────────────────────── */
.form-actions { display: flex; align-items: center; justify-content: flex-end; gap: var(--space-4); margin-top: var(--space-10); padding-top: var(--space-6); border-top: 1px solid var(--color-border); }
.form-actions--centered { justify-content: center; }

/* ── Recap ─────────────────────────────────────────────────────────────────── */
.recap-title { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-2); }
.recap-subtitle { font-size: var(--text-base); color: var(--color-text-secondary); margin-bottom: var(--space-8); }
.recap-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-2xl); overflow: hidden; margin-bottom: var(--space-5); }
.recap-card-header { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4) var(--space-6); background: var(--color-bg); border-bottom: 1px solid var(--color-border); }
.recap-card-icon { font-size: 1.25rem; }
.recap-card-title { font-size: var(--text-base); font-weight: var(--font-bold); color: var(--color-text); }
.recap-rows { padding: var(--space-2) var(--space-6); }
.recap-row { display: flex; justify-content: space-between; align-items: center; padding: var(--space-3) 0; border-bottom: 1px solid var(--color-border); }
.recap-row:last-child { border-bottom: none; }
.recap-row--total { background: var(--color-primary-light); margin: 0 calc(-1 * var(--space-6)); padding: var(--space-3) var(--space-6); }
.recap-row-label { font-size: var(--text-sm); color: var(--color-text-secondary); }
.recap-row-value { font-size: var(--text-sm); color: var(--color-text); font-weight: var(--font-semibold); }
.font-bold { font-weight: var(--font-bold) !important; }
.recap-total-amount { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-primary); }
.recap-row--stack { flex-direction: column; align-items: flex-start; gap: 4px; }
.recap-row--cats { align-items: flex-start; }
.recap-cats-list { display: flex; flex-wrap: wrap; gap: 4px; justify-content: flex-end; max-width: 60%; }
.recap-cat-chip {
  font-size: 0.68rem; font-weight: var(--font-semibold);
  background: var(--color-primary-light); color: var(--color-primary);
  padding: 2px 7px; border-radius: 99px; white-space: nowrap;
}

/* Pathologies avec personnes attribuées */
.pathology-list { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-2) 0; }
.pathology-item {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-3); background: var(--color-bg);
  border: 1px solid var(--color-border); border-radius: var(--radius-lg);
}
.pathology-code { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.pathology-persons { display: flex; flex-wrap: wrap; gap: 4px; }
.pathology-person-chip {
  display: inline-flex; align-items: center;
  padding: 3px 10px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold); color: white;
  box-shadow: 0 1px 2px rgba(0,0,0,.1);
}

/* ── Documents step ───────────────────────────────────────────────────────── */
.docs-page-header { margin-bottom: var(--space-6); }
.docs-page-title { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-2); }
.docs-page-sub { font-size: var(--text-base); color: var(--color-text-secondary); margin-bottom: var(--space-5); line-height: 1.5; }

.docs-legend-banner {
  display: flex; flex-wrap: wrap; gap: var(--space-4);
  background: #F0FDFA; border: 1px solid #99F6E4;
  border-radius: var(--radius-xl); padding: var(--space-4) var(--space-5);
}
.docs-legend-item { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); color: var(--color-text); }
.docs-legend-icon { font-size: 1.25rem; }

/* Grid de slots documents */
.docs-grid { display: grid; gap: var(--space-5); }
.docs-grid--adult { grid-template-columns: repeat(3, 1fr); }
.docs-grid--child { grid-template-columns: repeat(2, 1fr); }

.doc-item { display: flex; flex-direction: column; gap: var(--space-2); }
.doc-item-label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }

/* Zone d'upload */
.doc-slot {
  display: flex; align-items: center; justify-content: center; flex-direction: column;
  gap: var(--space-2); min-height: 110px; padding: var(--space-4);
  border: 2px dashed var(--color-border); border-radius: var(--radius-xl);
  background: var(--color-bg); cursor: pointer;
  transition: border-color .15s, background .15s;
  text-align: center; position: relative; overflow: hidden;
}
.doc-slot:hover { border-color: var(--color-primary); background: #F0FDFA; }
.doc-slot--uploaded {
  border-style: solid; border-color: #14B8A6;
  background: #F0FDFA; flex-direction: row; justify-content: flex-start;
  gap: var(--space-3); padding: var(--space-3) var(--space-4);
}
.doc-slot--error { border-color: #EF4444; background: #FEF2F2; }
.doc-input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }

.doc-slot-icon { font-size: 2rem; display: block; }
.doc-slot-hint { font-size: var(--text-xs); color: var(--color-text-secondary); line-height: 1.4; }

/* État fichier chargé */
.doc-done-icon { font-size: 1.5rem; flex-shrink: 0; }
.doc-file-info { flex: 1; min-width: 0; text-align: left; }
.doc-filename { display: block; font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.doc-filesize { display: block; font-size: 0.7rem; color: var(--color-text-secondary); margin-top: 2px; }

.doc-clear {
  flex-shrink: 0; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;
  background: #FEE2E2; color: #DC2626; border: none; border-radius: 50%;
  font-size: 0.7rem; font-weight: var(--font-bold); cursor: pointer;
  z-index: 2; position: relative;
  transition: background .15s;
}
.doc-clear:hover { background: #FECACA; }

.doc-error { font-size: var(--text-xs); color: #EF4444; margin-top: 2px; }

/* ── Mode de paiement ──────────────────────────────────────────────────────── */
.pm-options { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-2) 0; }
.pm-card {
  display: flex; align-items: center; gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  cursor: pointer; text-align: left;
  transition: border-color 0.2s, background 0.2s;
}
.pm-card:hover { border-color: var(--color-primary); }
.pm-card--active { border-color: var(--color-primary); background: #EFF6FF; }
.pm-radio {
  width: 20px; height: 20px; border-radius: 50%;
  border: 2px solid var(--color-border); flex-shrink: 0;
  transition: border-color 0.2s, background 0.2s;
}
.pm-radio--on { border-color: var(--color-primary); background: var(--color-primary); box-shadow: inset 0 0 0 4px white; }
.pm-info { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.pm-label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.pm-amount { font-size: 1.25rem; font-weight: var(--font-bold); color: var(--color-primary); line-height: 1.2; }
.pm-per-month { font-size: var(--text-sm); font-weight: var(--font-medium); }
.pm-freq { font-size: var(--text-xs); color: var(--color-text-secondary); }
.recap-monthly-hint { font-size: var(--text-sm); font-weight: var(--font-normal); color: var(--color-text-secondary); margin-left: var(--space-2); }
.payment-monthly-note { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: var(--space-1); }

/* ── Tarif notice ──────────────────────────────────────────────────────────── */
.pm-tariff-notice {
  display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap;
  padding: var(--space-3) var(--space-4);
  background: #FFFBEB; border: 1px solid #FDE68A; border-radius: var(--radius-lg);
  font-size: var(--text-sm); color: #78350F;
  margin-bottom: var(--space-3);
}
.pm-tariff-badge {
  background: #D97706; color: white;
  font-size: var(--text-xs); font-weight: var(--font-bold);
  padding: 2px 8px; border-radius: var(--radius-full);
  white-space: nowrap;
}
.pm-tariff-save { color: #15803D; font-weight: var(--font-semibold); }

/* ── Carte installment étendue ─────────────────────────────────────────────── */
.pm-card--installment { align-items: flex-start; }
.pm-card--installment .pm-info { width: 100%; }

/* ── Sélecteur de mois ─────────────────────────────────────────────────────── */
.pm-month-selector {
  display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap;
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}
.pm-month-label { font-size: var(--text-xs); color: var(--color-text-secondary); font-weight: var(--font-semibold); }
.pm-month-options { display: flex; gap: var(--space-2); }
.pm-month-btn {
  padding: 4px 14px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-full);
  background: white;
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  cursor: pointer; transition: all .15s;
}
.pm-month-btn:hover { border-color: var(--color-primary); color: var(--color-primary); }
.pm-month-btn--active { border-color: var(--color-primary); background: var(--color-primary); color: white; }

/* ── Tableau de ventilation ────────────────────────────────────────────────── */
.pm-breakdown {
  width: 100%; border-collapse: collapse;
  margin-top: var(--space-3);
  font-size: var(--text-sm);
}
.pm-breakdown td { padding: 5px var(--space-2); color: var(--color-text-secondary); }
.pm-breakdown tr:first-child td { border-top: 1px solid var(--color-border); padding-top: var(--space-3); }
.pm-breakdown-val { text-align: right; font-weight: var(--font-semibold); color: var(--color-text); white-space: nowrap; }
.pm-breakdown-total td {
  border-top: 2px solid var(--color-border);
  padding-top: var(--space-2); margin-top: var(--space-1);
  font-weight: var(--font-bold); color: var(--color-primary);
  font-size: var(--text-base);
}

/* ── Signature ───────────────────────────────────────────────────────────── */
.sig-card { display: flex; flex-direction: column; gap: var(--space-4); }
.recap-card-sub { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 2px 0 0; }

.sig-canvas-wrapper {
  position: relative;
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-xl);
  background: #FAFAFA;
  overflow: hidden;
  cursor: crosshair;
  transition: border-color .2s;
  min-height: 160px;
}
.sig-canvas-wrapper:hover { border-color: var(--color-primary); }
.sig-canvas-wrapper--filled { border-style: solid; border-color: #86EFAC; background: #F0FDF4; }
.sig-canvas-wrapper--error  { border-color: #FCA5A5; background: #FEF2F2; }

.sig-canvas {
  display: block;
  width: 100%;
  height: 160px;
  touch-action: none;
}

.sig-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  color: #CBD5E1;
  font-style: italic;
  pointer-events: none;
  user-select: none;
}

.sig-footer {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.sig-clear-btn {
  padding: 6px 16px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-full);
  background: white;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all .15s;
}
.sig-clear-btn:hover:not(:disabled) { border-color: #EF4444; color: #EF4444; }
.sig-clear-btn:disabled { opacity: .4; cursor: default; }

.sig-done-badge {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: #16A34A;
  display: flex;
  align-items: center;
  gap: 4px;
}

.sig-consent {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: #F8FAFC;
  cursor: pointer;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.5;
  transition: border-color .2s, background .2s;
}
.sig-consent:has(.sig-consent-cb:checked) {
  border-color: #86EFAC;
  background: #F0FDF4;
  color: var(--color-text);
}
.sig-consent--error { border-color: #FCA5A5; background: #FEF2F2; }
.sig-consent-cb { width: 18px; height: 18px; flex-shrink: 0; accent-color: var(--color-primary); margin-top: 1px; cursor: pointer; }
.sig-consent-link { color: var(--color-primary); font-weight: var(--font-semibold); text-decoration: underline; }

@media (max-width: 640px) {
  .sig-canvas { height: 130px; }
}

/* ── Eligibility notice ────────────────────────────────────────────────────── */
.eligibility-notice { display: flex; gap: var(--space-3); align-items: flex-start; background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: var(--radius-xl); padding: var(--space-4) var(--space-5); margin-bottom: var(--space-6); }
.eligibility-notice-icon { font-size: 1.25rem; flex-shrink: 0; }
.eligibility-notice p { font-size: var(--text-sm); color: #1E40AF; line-height: 1.6; }

/* ── Payment ───────────────────────────────────────────────────────────────── */
.payment-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-2xl); padding: var(--space-10); max-width: 560px; margin: 0 auto; text-align: center; }
.payment-logo {
  display: block;
  width: 180px; height: auto;
  margin: 0 auto var(--space-5);
  border-radius: var(--radius-xl);
  box-shadow: 0 4px 12px rgba(28, 182, 255, 0.25);
}
.wave-btn-content { display: inline-flex; align-items: center; gap: var(--space-3); }
.wave-btn-logo { height: 28px; width: auto; border-radius: 6px; background: white; padding: 2px 4px; }
.payment-title { font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); margin-bottom: var(--space-2); }
.payment-subtitle { font-size: var(--text-base); color: var(--color-text-secondary); margin-bottom: var(--space-8); }
.payment-amount-box { background: var(--color-primary-light); border-radius: var(--radius-xl); padding: var(--space-6); margin-bottom: var(--space-8); }
.payment-amount-label { font-size: var(--text-sm); color: var(--color-text-secondary); display: block; margin-bottom: 4px; }
.payment-amount { font-size: 2.25rem; font-weight: var(--font-bold); color: var(--color-primary); display: block; }
.payment-amount-freq { font-size: var(--text-xs); color: var(--color-text-secondary); }
.payment-steps-info { display: flex; flex-direction: column; gap: var(--space-3); margin-bottom: var(--space-8); text-align: left; }
.payment-step-info { display: flex; align-items: center; gap: var(--space-3); font-size: var(--text-sm); color: var(--color-text); }
.payment-step-num { width: 28px; height: 28px; border-radius: 50%; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-size: var(--text-xs); font-weight: var(--font-bold); flex-shrink: 0; }
.payment-phone-field { text-align: left; margin-bottom: var(--space-8); }
.payment-notice { margin-top: var(--space-5); font-size: var(--text-xs); color: var(--color-text-secondary); }

/* ── Error banner ──────────────────────────────────────────────────────────── */
.error-banner { display: flex; align-items: flex-start; gap: var(--space-3); background: #FEE2E2; border: 1px solid #FECACA; border-radius: var(--radius-xl); padding: var(--space-4) var(--space-5); margin-bottom: var(--space-6); }
.error-icon { font-size: 1.5rem; flex-shrink: 0; }
.error-content { flex: 1; }
.error-title { font-size: var(--text-sm); font-weight: var(--font-bold); color: #991B1B; margin-bottom: 2px; }
.error-message { font-size: var(--text-sm); color: #7F1D1D; line-height: 1.5; }

/* ── States ────────────────────────────────────────────────────────────────── */
.page-loader { display: flex; justify-content: center; padding: var(--space-16); }
.spinner { width: 48px; height: 48px; border: 3px solid var(--color-border); border-top-color: var(--color-primary); border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.error-state { text-align: center; padding: var(--space-16); display: flex; flex-direction: column; align-items: center; gap: var(--space-4); }
.link-back { color: var(--color-primary); text-decoration: none; font-weight: var(--font-semibold); }

@media (max-width: 640px) {
  .form-grid { grid-template-columns: 1fr; }
  .sub-hero-content { flex-direction: column; align-items: flex-start; }
  .sub-hero-actions { width: 100%; flex-direction: column; }
  .sub-hero-price { width: 100%; }
  .btn-add-child { width: 100%; justify-content: center; }
  .step { padding: 0 var(--space-2); }
  .step-label { display: none; }
  .form-actions { flex-direction: column-reverse; }
  .form-actions .btn { width: 100%; }
  .form-section-header--with-action { flex-direction: column; align-items: stretch; }
  .btn-remove-child { align-self: flex-end; }
  .docs-grid--adult { grid-template-columns: 1fr; }
  .docs-grid--child { grid-template-columns: 1fr; }
  .docs-legend-banner { flex-direction: column; }
}
</style>
