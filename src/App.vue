<template>
    <div class="shell">
        <header>
            <h1>Silk-Like Trial</h1>
            <p>Fast aerial combat, silk healing, Metroidvania traversal powered by Vue + Phaser.</p>
        </header>
        <GameViewport />
    </div>
</template>

<script setup>
    import GameViewport from './components/GameViewport.vue'
</script>

<style scoped>
    .shell {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;
        padding: 32px 20px 60px;
    }
    header {
        text-align: center;
        max-width: 720px;
    }
    h1 {
        margin: 0;
        font-size: 2.4rem;
        letter-spacing: 0.04em;
    }
    p {
        margin: 8px auto 0;
        color: var(--muted);
    }
</style>
