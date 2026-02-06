import Phaser from 'phaser'
import Player from '../objects/Player.js'
import Enemy from '../objects/Enemy.js'
import GlowPlant from '../objects/GlowPlant.js'
import { LEVEL, TILE_SIZE } from '../world/level.js'

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('Game')
    }

    create() {
        const worldWidth = LEVEL[0].length * TILE_SIZE
        const worldHeight = LEVEL.length * TILE_SIZE

        this.createBackgroundLayers(worldWidth, worldHeight)

        this.cursors = this.input.keyboard.createCursorKeys()
        this.moveKeys = this.input.keyboard.addKeys({
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            up: Phaser.Input.Keyboard.KeyCodes.W,
        })
        this.actionKeys = this.input.keyboard.addKeys({
            jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
            attack: Phaser.Input.Keyboard.KeyCodes.J,
            dash: Phaser.Input.Keyboard.KeyCodes.K,
            heal: Phaser.Input.Keyboard.KeyCodes.L,
        })

        this.platforms = this.physics.add.staticGroup()
        this.hazards = this.physics.add.staticGroup()
        this.pickups = this.physics.add.group({ allowGravity: false, immovable: true })
        this.decor = this.add.group()

        const levelInfo = this.buildLevel()

        this.player = new Player(this, levelInfo.spawn.x, levelInfo.spawn.y)
        this.player.setDepth(3)
        this.createPlayerTrail()

        this.enemies = this.add.group({ runChildUpdate: true })
        levelInfo.enemies.forEach(position => {
            const enemy = new Enemy(this, position.x, position.y)
            enemy.setDepth(2)
            this.enemies.add(enemy)
        })

        this.physics.world.setBounds(0, 0, worldWidth, worldHeight)
        this.cameras.main.setBounds(0, 0, worldWidth, worldHeight)
        this.cameras.main.startFollow(this.player, true, 0.08, 0.08)
        this.cameras.main.setZoom(1.05)
        this.cameras.main.fadeIn(250)

        this.createAmbientField(worldWidth, worldHeight)

        this.physics.add.collider(this.player, this.platforms)
        this.physics.add.collider(this.enemies, this.platforms)
        this.physics.add.collider(this.pickups, this.platforms)
        this.physics.add.collider(this.player, this.enemies, this.handlePlayerEnemy, null, this)
        this.physics.add.overlap(this.player, this.hazards, this.touchHazard, null, this)
        this.physics.add.overlap(this.player.attackHitbox, this.enemies, this.hitEnemy, null, this)
        this.physics.add.overlap(this.player, this.pickups, this.collectPickup, null, this)
        console.log('player texture?', this.textures.exists('player'), 'enemy texture?', this.textures.exists('enemy'))
    }

    update(time, delta) {
        if (this.auroraLayer) {
            this.auroraLayer.tilePositionX += delta * 0.008
            this.starLayer.tilePositionX += delta * 0.012
            this.mistLayer.tilePositionX -= delta * 0.006
            this.mistLayer.tilePositionY -= delta * 0.002
        }
        if (!this.player) {
            return
        }
        this.player.update({ cursors: this.cursors, wasd: this.moveKeys, actions: this.actionKeys }, time, delta)
    }

    createBackgroundLayers(width, height) {
        this.backdrop = this.add.tileSprite(0, 0, width, height, 'backdrop').setOrigin(0).setScrollFactor(0).setDepth(-6)

        this.auroraLayer = this.add
            .tileSprite(0, 0, width * 1.2, height, 'aurora')
            .setOrigin(0)
            .setScrollFactor(0.08)
            .setAlpha(0.8)
            .setDepth(-5)

        this.starLayer = this.add
            .tileSprite(0, 0, width * 1.6, height * 1.4, 'stardust')
            .setOrigin(0)
            .setScrollFactor(0.18)
            .setDepth(-4)
            .setBlendMode(Phaser.BlendModes.ADD)

        this.mistLayer = this.add
            .tileSprite(0, 0, width * 1.5, height * 1.3, 'mist')
            .setOrigin(0)
            .setScrollFactor(0.3)
            .setAlpha(0.4)
            .setDepth(-3)

        this.vignette = this.add
            .image(this.scale.width / 2, this.scale.height / 2, 'vignette')
            .setScrollFactor(0)
            .setDepth(10)
            .setDisplaySize(this.scale.width, this.scale.height)
            .setBlendMode(Phaser.BlendModes.MULTIPLY)
            .setAlpha(0.3)
    }

    createAmbientField(width, height) {
        this.ambientParticles = this.add.particles(0, 0, 'mote', {
            x: { min: 0, max: width },
            y: { min: 0, max: height },
            lifespan: 6000,
            speedX: { min: -12, max: 12 },
            speedY: { min: -8, max: 8 },
            scale: { start: 0.8, end: 0 },
            alpha: { start: 0.4, end: 0 },
            tint: [0x66e9ff, 0xffb0e8],
            blendMode: 'ADD',
            frequency: 320,
            quantity: 1,
        })

        this.ambientParticles.setDepth(-2)
        this.ambientParticles.setScrollFactor(0.22)
    }

    createPlayerTrail() {
        this.playerTrail = this.add.particles(0, 0, 'mote', {
            speed: { min: -60, max: 60 },
            angle: { min: 160, max: 380 },
            lifespan: 320,
            scale: { start: 0.6, end: 0 },
            alpha: { start: 0.6, end: 0 },
            frequency: 40,
            blendMode: 'ADD',
        })

        this.playerTrail.setDepth(2)
        this.playerTrail.startFollow(this.player, 0, 12)
    }

    buildLevel() {
        const spawn = { x: TILE_SIZE * 2, y: TILE_SIZE * 2 }
        const enemySpawns = []

        LEVEL.forEach((row, rowIndex) => {
            ;[...row].forEach((cell, colIndex) => {
                const x = colIndex * TILE_SIZE + TILE_SIZE / 2
                const y = rowIndex * TILE_SIZE + TILE_SIZE / 2

                if (cell === 'X') {
                    const block = this.platforms.create(x, y, 'platform')
                    block.refreshBody()
                } else if (cell === 'P') {
                    spawn.x = x
                    spawn.y = y
                } else if (cell === 'E') {
                    enemySpawns.push({ x, y: y - 10 })
                } else if (cell === 'C') {
                    const pickup = this.physics.add.sprite(x, y - 12, 'pickup')
                    pickup.body.allowGravity = false
                    pickup.setScale(0.9)
                    pickup.setDepth(2)
                    this.pickups.add(pickup)
                    this.tweens.add({
                        targets: pickup,
                        angle: 360,
                        duration: 1400,
                        repeat: -1,
                        ease: 'Linear',
                    })
                } else if (cell === 'V') {
                    const hazard = this.hazards.create(x, y, 'spike')
                    hazard.refreshBody()
                } else if (cell === 'G') {
                    const plant = new GlowPlant(this, x, y + TILE_SIZE / 2)
                    this.decor.add(plant)
                }
            })
        })

        return {
            spawn,
            enemies: enemySpawns,
            width: LEVEL[0].length * TILE_SIZE,
            height: LEVEL.length * TILE_SIZE,
        }
    }

    hitEnemy(hitbox, enemy) {
        if (!this.player.isAttacking || !enemy.active) {
            return
        }
        const dropPoint = { x: enemy.x, y: enemy.y }
        const killed = enemy.takeDamage(1)
        if (killed) {
            this.spawnPickup(dropPoint.x, dropPoint.y - 10)
        }
    }

    handlePlayerEnemy(player, enemy) {
        if (!enemy.active) {
            return
        }
        if (player.body.velocity.y > 180 && player.isAttacking) {
            const dropPoint = { x: enemy.x, y: enemy.y }
            const killed = enemy.takeDamage(2)
            player.setVelocityY(-260)
            if (killed) {
                this.spawnPickup(dropPoint.x, dropPoint.y)
            }
        } else {
            player.takeDamage(1)
        }
    }

    touchHazard(player) {
        player.takeDamage(1)
    }

    collectPickup(player, pickup) {
        pickup.destroy()
        player.changeEnergy(1)
    }

    spawnPickup(x, y) {
        const pickup = this.physics.add.sprite(x, y, 'pickup')
        pickup.body.allowGravity = false
        pickup.setScale(0.9)
        pickup.setDepth(2)
        this.pickups.add(pickup)
        this.tweens.add({
            targets: pickup,
            alpha: { from: 0.4, to: 1 },
            duration: 600,
            yoyo: true,
            repeat: -1,
        })
    }
}
