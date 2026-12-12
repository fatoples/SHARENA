<template>
  <section id="meet-our-team" class="team-section" aria-labelledby="team-section-heading">
    <div class="container">
      <div class="team-header">
        <div>
          <span class="eyebrow">05 / Program Studi Bisnis Digital</span>
          <h2 id="team-section-heading" class="team-title">Meet Our Team — Tim Pengembang SHARENA</h2>
        </div>
        <p class="team-subtitle">
          Kenali lima mahasiswa di balik perancangan, arsitektur sistem, desain antarmuka, dan pengujian platform SHARENA. Klik profil untuk melihat kontribusi lengkap masing-masing anggota.
        </p>
      </div>

      <div class="team-grid">
        <button
          v-for="(member, idx) in teamMembers"
          :key="member.nim"
          type="button"
          class="member-tile"
          :aria-label="`Lihat detail profil ${member.name}`"
          @click="openMember(idx)"
          @mousemove="e => onTileMove(e, member.nim)"
          @mouseleave="() => onTileLeave(member.nim)"
        >
          <div class="member-photo-frame" :style="getTileStyle(member.nim)">
            <img
              :src="member.photo"
              :alt="member.name"
              class="member-photo"
              loading="lazy"
              @error="e => handleImgError(e, '/images/avatars/renter-default.png')"
            />
            <div class="photo-overlay">
              <span class="overlay-index">0{{ idx + 1 }}</span>
              <span class="overlay-action">Lihat Profil &rarr;</span>
            </div>
          </div>

          <div class="member-meta-block">
            <div class="member-nim">NIM {{ member.nim }}</div>
            <h3 class="member-name">{{ member.name }}</h3>
            <p class="member-role">{{ member.role }}</p>
          </div>
        </button>
      </div>
    </div>

    <!-- INTERACTIVE MEMBER DETAIL MODAL -->
    <Transition name="team-modal">
      <div
        v-if="activeMember"
        class="team-modal-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`modal-member-${activeMember.nim}`"
        @click.self="closeModal"
      >
        <div class="team-modal-panel">
          <button
            ref="closeBtnRef"
            type="button"
            class="modal-close-btn"
            aria-label="Tutup modal profil"
            @click="closeModal"
          >
            ✕
          </button>

          <div class="modal-grid">
            <div class="modal-photo-col">
              <img
                :src="activeMember.photo"
                :alt="activeMember.name"
                class="modal-portrait"
                @error="e => handleImgError(e, '/images/avatars/renter-default.png')"
              />
            </div>

            <div class="modal-info-col">
              <span class="eyebrow">Anggota 0{{ activeIndex + 1 }} · Tim Pengembang SHARENA</span>
              <h2 :id="`modal-member-${activeMember.nim}`" class="modal-name">
                {{ activeMember.name }}
              </h2>

              <div class="modal-specs">
                <div class="spec-row">
                  <span class="spec-label">NIM</span>
                  <span class="spec-val">{{ activeMember.nim }}</span>
                </div>
                <div class="spec-row">
                  <span class="spec-label">Posisi</span>
                  <span class="spec-val">{{ activeMember.role }}</span>
                </div>
              </div>

              <div class="modal-contribution">
                <span class="contrib-heading">Peran & Kontribusi di SHARENA</span>
                <p class="contrib-text">{{ activeMember.contribution }}</p>
              </div>

              <div class="modal-switcher">
                <button type="button" class="btn btn-outline btn-sm" @click="prevMember">
                  &larr; Sebelumnya
                </button>
                <span class="switcher-counter">{{ activeIndex + 1 }} / {{ teamMembers.length }}</span>
                <button type="button" class="btn btn-outline btn-sm" @click="nextMember">
                  Berikutnya &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </section>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { teamMembers } from '../data/teamMembers';
import { handleImgError } from '../utils/media';

const activeIndex = ref(null);
const closeBtnRef = ref(null);
const tileTransforms = reactive({});
let finePointerEnabled = false;

const activeMember = computed(() => {
  if (activeIndex.value === null) return null;
  return teamMembers[activeIndex.value] || null;
});

function getTileStyle(nim) {
  return tileTransforms[nim] || {};
}

function onTileMove(e, nim) {
  if (!finePointerEnabled) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  const rotateY = (x - 0.5) * 9;
  const rotateX = (0.5 - y) * 9;
  tileTransforms[nim] = {
    transform: `perspective(850px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 14px)`,
    transition: 'transform 0.08s ease-out'
  };
}

function onTileLeave(nim) {
  tileTransforms[nim] = {
    transform: 'perspective(850px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
    transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
  };
}

async function openMember(idx) {
  activeIndex.value = idx;
  document.body.style.overflow = 'hidden';
  await nextTick();
  closeBtnRef.value?.focus();
}

function closeModal() {
  activeIndex.value = null;
  document.body.style.overflow = '';
}

function prevMember() {
  if (activeIndex.value === null) return;
  activeIndex.value = (activeIndex.value - 1 + teamMembers.length) % teamMembers.length;
}

function nextMember() {
  if (activeIndex.value === null) return;
  activeIndex.value = (activeIndex.value + 1) % teamMembers.length;
}

function handleKeydown(e) {
  if (activeIndex.value === null) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft') prevMember();
  if (e.key === 'ArrowRight') nextMember();
}

onMounted(() => {
  const fine = window.matchMedia('(pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  finePointerEnabled = fine && !reduced;
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
  document.body.style.overflow = '';
});
</script>

<style scoped>
.team-section {
  padding: clamp(64px, 7vw, 108px) 0;
  border-bottom: 1px solid var(--line);
  background: var(--white);
}

.team-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  align-items: end;
  margin-bottom: 48px;
}

.team-title {
  font-size: clamp(1.65rem, 2.8vw, 2.35rem);
  font-weight: 800;
  margin-top: 8px;
}

.team-subtitle {
  font-size: 0.96rem;
  color: var(--muted);
  line-height: 1.65;
  max-width: 520px;
  justify-self: end;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 24px;
}

.member-tile {
  background: none;
  border: none;
  padding: 0;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 14px;
  outline: none;
}

.member-tile:focus-visible .member-photo-frame {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}

.member-photo-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 3.8;
  background: var(--alabaster);
  border-radius: var(--radius-md);
  overflow: hidden;
  transform-style: preserve-3d;
  will-change: transform;
  box-shadow: 0 4px 14px rgba(17, 17, 17, 0.06);
  transition: box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.member-tile:hover .member-photo-frame {
  box-shadow: 0 22px 42px rgba(17, 17, 17, 0.16);
}

.member-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  filter: grayscale(100%) contrast(1.04);
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), filter 0.4s ease;
  display: block;
}

.member-tile:hover .member-photo {
  transform: scale(1.055);
  filter: grayscale(35%) contrast(1.04);
}

.photo-overlay {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 14px;
  background: linear-gradient(180deg, transparent 0%, rgba(17, 17, 17, 0.85) 100%);
  color: var(--white);
  display: flex;
  justify-content: space-between;
  align-items: center;
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.member-tile:hover .photo-overlay,
.member-tile:focus-visible .photo-overlay {
  opacity: 1;
  transform: translateY(0);
}

.overlay-index {
  font-family: var(--font-heading);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #D4D4D4;
}

.overlay-action {
  font-family: var(--font-heading);
  font-size: 0.76rem;
  font-weight: 700;
}

.member-meta-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.member-nim {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}

.member-name {
  font-family: var(--font-heading);
  font-size: 1.02rem;
  font-weight: 800;
  color: var(--ink);
  line-height: 1.25;
}

.member-role {
  font-size: 0.8rem;
  color: var(--charcoal);
  line-height: 1.4;
}

/* MODAL POPUP */
.team-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(17, 17, 17, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1200;
}

.team-modal-panel {
  position: relative;
  width: 100%;
  max-width: 820px;
  max-height: 92vh;
  overflow-y: auto;
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xl);
}

.modal-close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--ink);
  font-size: 0.95rem;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s, border-color 0.2s;
}

.modal-close-btn:hover {
  background: var(--ink);
  color: var(--white);
  border-color: var(--ink);
}

.modal-grid {
  display: grid;
  grid-template-columns: 0.95fr 1.15fr;
  align-items: stretch;
}

.modal-photo-col {
  background: var(--alabaster);
  min-height: 380px;
}

.modal-portrait {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  filter: grayscale(25%) contrast(1.03);
  display: block;
}

.modal-info-col {
  padding: 40px 36px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.modal-name {
  font-size: clamp(1.55rem, 2.5vw, 2.05rem);
  font-weight: 800;
  margin: 10px 0 20px;
  color: var(--ink);
}

.modal-specs {
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  padding: 14px 0;
  margin-bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.spec-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 0.88rem;
}

.spec-label {
  color: var(--muted);
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.74rem;
  letter-spacing: 0.08em;
}

.spec-val {
  color: var(--ink);
  font-weight: 700;
  text-align: right;
}

.modal-contribution {
  margin-bottom: 28px;
}

.contrib-heading {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 8px;
}

.contrib-text {
  font-size: 0.94rem;
  color: var(--charcoal);
  line-height: 1.7;
}

.modal-switcher {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}

.switcher-counter {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
}

/* Modal Transitions */
.team-modal-enter-active,
.team-modal-leave-active {
  transition: opacity 0.25s ease;
}

.team-modal-enter-active .team-modal-panel,
.team-modal-leave-active .team-modal-panel {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
}

.team-modal-enter-from,
.team-modal-leave-to {
  opacity: 0;
}

.team-modal-enter-from .team-modal-panel,
.team-modal-leave-to .team-modal-panel {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}

@media (max-width: 1120px) {
  .team-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .team-header {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .team-subtitle {
    justify-self: start;
  }
  .modal-grid {
    grid-template-columns: 1fr;
  }
  .modal-photo-col {
    min-height: 280px;
    max-height: 340px;
  }
  .modal-info-col {
    padding: 28px 24px;
  }
}

@media (max-width: 640px) {
  .team-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px 14px;
  }
}

@media (max-width: 420px) {
  .team-grid {
    grid-template-columns: 1fr;
  }
}
</style>
