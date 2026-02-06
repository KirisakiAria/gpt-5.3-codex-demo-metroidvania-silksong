import Phaser from 'phaser'
import BootScene from './scenes/BootScene.js'
import GameScene from './scenes/GameScene.js'

export function createGame(parentElement) {
    return new Phaser.Game({
        type: Phaser.AUTO,
        width: 960,
        height: 540,
        parent: parentElement,
        backgroundColor: '#05070f',
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 1050 },
                debug: false,
            },
        },
        scene: [BootScene, GameScene],
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
        },
    })
}
