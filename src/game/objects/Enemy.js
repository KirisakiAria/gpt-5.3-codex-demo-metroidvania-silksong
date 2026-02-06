import Phaser from 'phaser'

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy')
        scene.add.existing(this)
        scene.physics.add.existing(this)

        this.setCollideWorldBounds(true)
        this.setSize(20, 30).setOffset(5, 3)

        this.speed = 70 + Phaser.Math.Between(-15, 15)
        this.direction = Phaser.Math.Between(0, 1) === 0 ? -1 : 1
        this.health = 3
    }

    preUpdate(time, delta) {
        super.preUpdate(time, delta)
        if (!this.body || !this.active) {
            return
        }
        this.setVelocityX(this.direction * this.speed)

        if (this.body.blocked.left || this.body.blocked.right) {
            this.direction *= -1
        } else {
            const distance = Phaser.Math.Distance.Between(this.x, this.y, this.scene.player.x, this.scene.player.y)
            if (distance < 260) {
                this.direction = this.scene.player.x < this.x ? -1 : 1
            }
        }
        this.setFlipX(this.direction < 0)
    }

    takeDamage(amount) {
        if (!this.active) {
            return false
        }
        this.health -= amount
        if (this.health <= 0) {
            this.disableBody(true, true)
            this.scene.time.delayedCall(100, () => this.destroy())
            return true
        }
        this.setTint(0xffdede)
        this.scene.time.delayedCall(150, () => this.clearTint())
        return false
    }
}
