import Phaser from 'phaser'
import { eventBus } from '../eventBus.js'

export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player_idle')
        scene.add.existing(this)
        scene.physics.add.existing(this)

        this.setCollideWorldBounds(true)
        this.setSize(20, 44).setOffset(6, 1)

        this.speed = 280
        this.jumpForce = 420
        this.maxJumps = 2
        this.jumpCount = 0

        this.dashDuration = 170
        this.dashSpeed = 620
        this.dashTimer = 0
        this.canDash = true
        this.isDashing = false

        this.attackCooldown = 220
        this.lastAttack = 0
        this.isAttacking = false

        this.health = 5
        this.maxHealth = 5
        this.energy = 3
        this.maxEnergy = 6

        this.invincibleTime = 0
        this.lastHeal = 0
        this.facing = 1

        this.attackPoseUntil = 0
        this.dashTrailGap = 34 // 拖影间隔(ms)
        this.dashTrailTimer = 0

        this._hitStopLock = false

        this.attackHitbox = scene.add.rectangle(this.x, this.y, 40, 24, 0xffffff, 0)
        scene.physics.add.existing(this.attackHitbox)
        this.attackHitbox.body.allowGravity = false
        this.attackHitbox.body.enable = false
        this.attackHitbox.body.setSize(40, 20)
        this.attackHitbox.setDepth(5)

        this.emitStats()
    }

    preUpdate(time, delta) {
        super.preUpdate(time, delta)
        if (this.invincibleTime > 0) {
            this.invincibleTime -= delta
            if (this.invincibleTime <= 0) {
                this.clearTint()
            }
        }
        if (this.isDashing) {
            this.dashTimer -= delta

            this.dashTrailTimer -= delta
            if (this.dashTrailTimer <= 0) {
                this.spawnDashAfterImage()
                this.dashTrailTimer = this.dashTrailGap
            }

            if (this.dashTimer <= 0) {
                this.endDash()
            }
        }
        const offsetX = this.facing >= 0 ? 28 : -28
        this.attackHitbox.setPosition(this.x + offsetX, this.y - 4)
    }

    update(input, time) {
        if (!this.body) {
            return
        }
        const { cursors, wasd, actions } = input
        const left = (cursors.left && cursors.left.isDown) || (wasd.left && wasd.left.isDown)
        const right = (cursors.right && cursors.right.isDown) || (wasd.right && wasd.right.isDown)

        const jumpPressed =
            (actions.jump && Phaser.Input.Keyboard.JustDown(actions.jump)) ||
            (cursors.up && Phaser.Input.Keyboard.JustDown(cursors.up)) ||
            (wasd.up && Phaser.Input.Keyboard.JustDown(wasd.up))

        const onGround = this.body.blocked.down
        const touchingWall = this.body.blocked.left || this.body.blocked.right

        if (onGround) {
            this.jumpCount = 0
            this.canDash = true
        }

        let moveDir = 0
        if (!this.isDashing) {
            moveDir = (left ? -1 : 0) + (right ? 1 : 0)
            if (moveDir !== 0) {
                this.setVelocityX(moveDir * this.speed)
                this.setFacing(moveDir) // 你前面加过的朝向函数
            } else {
                this.setVelocityX(this.body.velocity.x * 0.8)
            }
        }

        if (jumpPressed) {
            if (onGround || this.jumpCount < this.maxJumps) {
                this.setVelocityY(-this.jumpForce)
                this.jumpCount += 1
            } else if (touchingWall) {
                const dir = this.body.blocked.left ? 1 : -1
                this.setVelocityY(-this.jumpForce * 0.9)
                this.setVelocityX(dir * this.speed * 1.2)
                this.setFacing(dir)
            }
        }

        if (!onGround && touchingWall && this.body.velocity.y > 60 && !this.isDashing) {
            this.setVelocityY(60)
        }

        if (actions.dash && Phaser.Input.Keyboard.JustDown(actions.dash) && this.canDash && this.energy > 0) {
            this.startDash()
        }

        if (actions.attack && Phaser.Input.Keyboard.JustDown(actions.attack) && time - this.lastAttack > this.attackCooldown) {
            this.startAttack(time)
        }

        if (actions.heal && actions.heal.isDown && onGround && this.energy >= 2 && this.health < this.maxHealth && time - this.lastHeal > 600) {
            this.health = Math.min(this.health + 1, this.maxHealth)
            this.changeEnergy(-2)
            this.lastHeal = time
            this.setTint(0x8fffc3)
            this.scene.time.delayedCall(150, () => this.clearTint())
            this.emitStats()
        }

        this.updateVisualState(time, onGround, moveDir)
    }

    updateVisualState(time, onGround, moveDir) {
        let key = 'player_idle'

        if (time < this.attackPoseUntil) {
            key = 'player_attack'
        } else if (this.isDashing) {
            key = Math.floor(time / 70) % 2 === 0 ? 'player_run1' : 'player_run2'
        } else if (!onGround) {
            key = 'player_air'
        } else if (Math.abs(this.body.velocity.x) > 35 && moveDir !== 0) {
            key = Math.floor(time / 110) % 2 === 0 ? 'player_run1' : 'player_run2'
        }

        if (this.texture.key !== key) {
            this.setTexture(key)
        }
    }

    spawnDashAfterImage() {
        if (!this.active || !this.texture) return

        const ghost = this.scene.add
            .image(this.x, this.y, this.texture.key)
            .setDepth(this.depth - 0.1)
            .setFlipX(this.flipX)
            .setScale(this.scaleX, this.scaleY)
            .setAlpha(0.42)
            .setTint(0xaeefff)

        this.scene.tweens.add({
            targets: ghost,
            x: ghost.x - this.facing * 10,
            alpha: 0,
            duration: 150,
            ease: 'Quad.easeOut',
            onComplete: () => ghost.destroy(),
        })
    }

    setFacing(dir) {
        if (dir === 0) return
        this.facing = dir > 0 ? 1 : -1
        this.setFlipX(this.facing > 0)
    }

    startDash() {
        this.isDashing = true
        this.canDash = false
        this.dashTimer = this.dashDuration
        this.body.allowGravity = false
        this.setVelocityY(0)
        this.setVelocityX(this.facing * this.dashSpeed)
        this.dashTrailTimer = 0
        this.spawnDashAfterImage() // 立刻出第一道残影
    }

    endDash() {
        this.isDashing = false
        this.body.allowGravity = true
    }

    startAttack(time) {
        this.isAttacking = true
        this.lastAttack = time
        this.attackPoseUntil = time + 130

        this.attackHitbox.body.enable = true
        this.attackHitbox.active = true

        this.playAttackVfx()

        this.scene.time.delayedCall(140, () => {
            this.finishAttack()
        })
    }

    finishAttack() {
        this.isAttacking = false
        this.attackHitbox.body.enable = false
        this.attackHitbox.active = false
    }

    takeDamage(amount) {
        if (this.invincibleTime > 0) {
            return
        }
        this.health = Math.max(this.health - amount, 0)
        this.invincibleTime = 800
        this.setTint(0xff8a8a)
        this.scene.cameras.main.shake(120, 0.01)
        if (this.health <= 0) {
            this.handleDeath()
        } else {
            this.setVelocityY(-240)
        }
        this.emitStats()
    }

    handleDeath() {
        this.setVelocity(0, 0)
        this.scene.time.delayedCall(900, () => {
            this.scene.scene.restart()
        })
    }

    changeEnergy(delta) {
        this.energy = Phaser.Math.Clamp(this.energy + delta, 0, this.maxEnergy)
        this.emitStats()
    }

    emitStats() {
        eventBus.emit('player-stats-changed', {
            health: this.health,
            maxHealth: this.maxHealth,
            energy: this.energy,
            maxEnergy: this.maxEnergy,
        })
    }

    playAttackVfx() {
        const dir = this.facing
        const baseX = this.x + dir * 20
        const baseY = this.y - 5
        const rot = dir === 1 ? -0.22 : Math.PI + 0.22

        const echo = this.scene.add
            .image(baseX, baseY, 'slash_echo')
            .setDepth(7)
            .setFlipX(dir === -1)
            .setRotation(rot)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setScale(0.55)
            .setAlpha(0.0)

        const core = this.scene.add
            .image(baseX + dir * 2, baseY - 1, 'slash_main')
            .setDepth(8)
            .setFlipX(dir === -1)
            .setRotation(rot)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setScale(0.45)
            .setAlpha(0.0)

        this.scene.tweens.add({
            targets: echo,
            alpha: { from: 0.0, to: 0.65 },
            scale: { from: 0.55, to: 1.18 },
            x: baseX + dir * 10,
            y: baseY - 2,
            duration: 120,
            ease: 'Cubic.easeOut',
            onComplete: () => echo.destroy(),
        })

        this.scene.tweens.add({
            targets: core,
            alpha: { from: 0.0, to: 1.0 },
            scale: { from: 0.45, to: 1.0 },
            x: baseX + dir * 18,
            y: baseY - 3,
            duration: 90,
            ease: 'Expo.easeOut',
            onComplete: () => core.destroy(),
        })

        // 刀尖冲击环
        const tipX = this.x + dir * 36
        const tipY = this.y - 10
        const ring = this.scene.add.image(tipX, tipY, 'shock_ring').setDepth(8).setBlendMode(Phaser.BlendModes.ADD).setScale(0.2).setAlpha(0.85)

        this.scene.tweens.add({
            targets: ring,
            scale: 1.4,
            alpha: 0,
            duration: 160,
            ease: 'Quad.easeOut',
            onComplete: () => ring.destroy(),
        })

        this.spawnSlashMotes(tipX, tipY, dir)
    }

    spawnSlashMotes(x, y, dir) {
        for (let i = 0; i < 7; i++) {
            const p = this.scene.add
                .image(x, y, 'mote')
                .setDepth(8)
                .setBlendMode(Phaser.BlendModes.ADD)
                .setTint(i % 2 ? 0xbef6ff : 0xffffff)
                .setAlpha(0.9)
                .setScale(Phaser.Math.FloatBetween(0.7, 1.4))

            const vx = Phaser.Math.Between(18, 75) * dir
            const vy = Phaser.Math.Between(-45, 20)

            this.scene.tweens.add({
                targets: p,
                x: x + vx,
                y: y + vy,
                alpha: 0,
                scale: 0.2,
                duration: Phaser.Math.Between(120, 200),
                ease: 'Quad.easeOut',
                onComplete: () => p.destroy(),
            })
        }
    }

    // 命中确认（在敌人真正受伤时调用）
    playHitConfirm(hitX, hitY) {
        const s = this.scene.add.image(hitX, hitY, 'hit_spark').setDepth(9).setBlendMode(Phaser.BlendModes.ADD).setScale(0.45).setAlpha(1)

        this.scene.tweens.add({
            targets: s,
            scale: 1.6,
            alpha: 0,
            angle: 90,
            duration: 120,
            ease: 'Cubic.easeOut',
            onComplete: () => s.destroy(),
        })

        const cam = this.scene.cameras.main
        if (cam) cam.shake(90, 0.0045)

        this.doHitStop(38)
    }

    doHitStop(ms = 38) {
        if (this._hitStopLock) return
        this._hitStopLock = true
        this.scene.physics.world.pause()
        this.scene.time.delayedCall(ms, () => {
            this.scene.physics.world.resume()
            this._hitStopLock = false
        })
    }
}
