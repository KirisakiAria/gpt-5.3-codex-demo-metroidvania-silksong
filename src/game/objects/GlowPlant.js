import Phaser from 'phaser'

export default class GlowPlant extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x, y)
        scene.add.existing(this)

        const stem = scene.make.image({ key: 'flora', add: false })
        stem.setOrigin(0.5, 1)

        const orb = scene.make.image({ key: 'orb', add: false })
        orb.setOrigin(0.5, 0.5)
        orb.y = -58
        orb.setBlendMode(Phaser.BlendModes.ADD)

        this.add([stem, orb])
        this.setDepth(-1)
        this.setScale(0.8 + Phaser.Math.FloatBetween(-0.1, 0.2))

        scene.tweens.add({
            targets: this,
            y: '+=10',
            duration: Phaser.Math.Between(1800, 2600),
            ease: 'Sine.inOut',
            yoyo: true,
            repeat: -1,
        })

        scene.tweens.add({
            targets: orb,
            alpha: { from: 0.35, to: 1 },
            scale: { from: 0.7, to: 1.2 },
            duration: Phaser.Math.Between(1000, 1600),
            ease: 'Sine.inOut',
            yoyo: true,
            repeat: -1,
        })
    }
}
