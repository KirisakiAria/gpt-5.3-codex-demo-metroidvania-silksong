<template>
    <section class="viewport">
        <div ref="gameRoot" class="game-surface"></div>
        <div class="hud">
            <div class="stat-block glass">
                <div class="stat-line">
                    <span class="label">HP</span>
                    <div class="bar">
                        <div class="fill hp" :style="{ width: hpWidth + '%' }"></div>
                    </div>
                    <span class="value">{{ stats.health }} / {{ stats.maxHealth }}</span>
                </div>
                <div class="stat-line">
                    <span class="label">Silk</span>
                    <div class="bar">
                        <div class="fill energy" :style="{ width: energyWidth + '%' }"></div>
                    </div>
                    <span class="value">{{ stats.energy }} / {{ stats.maxEnergy }}</span>
                </div>
                <div class="controls">
                    <span>Move: Arrows / WASD</span>
                    <span>Jump: Space</span>
                    <span>Attack: J</span>
                    <span>Dash: K</span>
                    <span>Heal: L</span>
                </div>
            </div>
            <!-- <div class="biome-card glass">
                <span class="eyebrow">Biome</span>
                <h2>{{ biome.name }}</h2>
                <p>{{ biome.description }}</p>
                <div class="tags">
                    <span v-for="tag in biome.tags" :key="tag">{{ tag }}</span>
                </div>
            </div> -->
        </div>
    </section>
</template>

<script setup>
    import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
    import { createGame } from '../game/index.js'
    import { eventBus } from '../game/eventBus.js'

    const defaultStats = { health: 5, maxHealth: 5, energy: 3, maxEnergy: 6 }
    const stats = ref({ ...defaultStats })
    const biome = {
        name: 'Loom Thread Cavern',
        description: 'Aurora fog wraps silk spires while biolumes recharge your thread.',
        tags: ['Parallax aurora', 'Bioluminescent flora', 'Ambient motes'],
    }

    const clampPercent = (value, max) => {
        if (!max) {
            return 0
        }
        return Math.max(0, Math.min(100, (value / max) * 100))
    }

    const hpWidth = computed(() => clampPercent(stats.value.health, stats.value.maxHealth))
    const energyWidth = computed(() => clampPercent(stats.value.energy, stats.value.maxEnergy))

    const gameRoot = ref(null)
    let phaserGame = null

    function updateStats(payload) {
        stats.value = { ...stats.value, ...payload }
    }

    onMounted(() => {
        phaserGame = createGame(gameRoot.value)
        eventBus.on('player-stats-changed', updateStats)
    })

    onBeforeUnmount(() => {
        eventBus.off('player-stats-changed', updateStats)
        if (phaserGame) {
            phaserGame.destroy(true)
            phaserGame = null
        }
    })
</script>

<style scoped>
    .viewport {
        position: relative;
        width: min(980px, 95vw);
        aspect-ratio: 16 / 9;
        border-radius: 26px;
        box-shadow: 0 18px 60px rgba(4, 5, 17, 0.85);
        overflow: hidden;
    }
    .game-surface {
        width: 100%;
        height: 100%;
        background: linear-gradient(145deg, #05070f, #0f1935);
    }
    .hud {
        position: absolute;
        inset: 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        pointer-events: none;
    }
    .glass {
        background: var(--panel);
        border-radius: 18px;
        padding: 14px 20px;
        box-shadow: 0 12px 30px rgba(4, 5, 17, 0.4);
        backdrop-filter: blur(12px);
    }
    .stat-block {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
    .stat-line {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    .label {
        font-size: 0.9rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
    }
    .bar {
        flex: 1;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.18);
        overflow: hidden;
    }
    .fill {
        height: 100%;
        border-radius: inherit;
        transition: width 0.2s ease-out;
    }
    .hp {
        background: linear-gradient(90deg, #ff758f, #fdda94);
    }
    .energy {
        background: linear-gradient(90deg, #5fffd1, #73c5ff);
    }
    .value {
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.9rem;
    }
    .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 16px;
        font-size: 0.75rem;
        color: var(--muted);
        letter-spacing: 0.04em;
    }
    .biome-card {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.2em;
        font-size: 0.7rem;
        color: var(--accent);
    }
    h2 {
        margin: 0;
        font-size: 1.4rem;
        letter-spacing: 0.04em;
    }
    p {
        margin: 0;
        color: rgba(255, 255, 255, 0.8);
    }
    .tags {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }
    .tags span {
        font-size: 0.7rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
    }
    @media (max-width: 720px) {
        .hud {
            inset: 12px;
        }
        .glass {
            padding: 12px 14px;
        }
    }
</style>
