import Phaser from 'phaser'

export default class BootScene extends Phaser.Scene {
    constructor() {
        super('Boot')
    }

    preload() {
        this.createSilkDuelistPlayerTextures()
        this.createBeetleMonsterTexture('enemy')
        this.createPlatformTexture()
        this.createPickupTexture()
        this.createSpike()
        this.createSlash()
        this.createGlowPlantAssets()
        this.createBackgroundSheets()
        this.createMoteTexture()
        this.createVignette()
        this.createAttackFxTextures()
    }

    create() {
        this.scene.start('Game')
    }

    createGradientTexture(key, width, height, topColor, bottomColor, radius = 8) {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false })
        graphics.fillStyle(topColor, 1)
        graphics.fillRoundedRect(0, 0, width, height, radius)
        graphics.lineStyle(2, 0xffffff, 0.18)
        graphics.strokeRoundedRect(0, 0, width, height, radius)
        graphics.generateTexture(key, width, height)
        graphics.destroy()
    }

    createPlatformTexture() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false })
        graphics.fillGradientStyle(0x1e2540, 0x1e2540, 0x11152b, 0x11152b, 1)
        graphics.fillRoundedRect(0, 0, 48, 48, 8)
        graphics.lineStyle(2, 0x68fbd8, 0.25)
        graphics.strokeRoundedRect(0, 0, 48, 48, 8)
        graphics.generateTexture('platform', 48, 48)
        graphics.destroy()
    }

    createPickupTexture() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false })
        graphics.fillStyle(0xffffff, 0.1)
        graphics.fillCircle(20, 20, 18)
        graphics.fillStyle(0x62fadb, 0.7)
        graphics.fillCircle(20, 20, 12)
        graphics.fillStyle(0xffb9ef, 0.7)
        graphics.fillCircle(16, 16, 7)
        graphics.generateTexture('pickup', 40, 40)
        graphics.destroy()
    }

    createGlowPlantAssets() {
        const flora = this.make.graphics({ x: 0, y: 0, add: false })

        // --- 修复开始 ---
        // 使用 Phaser.Curves.Path 来处理曲线

        flora.lineStyle(4, 0x76ffe0, 1)

        // 第一条曲线
        const path1 = new Phaser.Curves.Path(24, 96)
        path1.quadraticBezierTo(10, 60, 24, 20)
        path1.draw(flora) // 将路径绘制到 flora graphics 上

        // 第二条曲线
        const path2 = new Phaser.Curves.Path(24, 60)
        path2.quadraticBezierTo(40, 40, 34, 10)
        path2.draw(flora)
        // --- 修复结束 ---

        flora.fillStyle(0x112437, 1)
        flora.fillEllipse(24, 96, 28, 10)
        flora.generateTexture('flora', 48, 96)
        flora.destroy()

        const orb = this.make.graphics({ x: 0, y: 0, add: false })
        orb.fillStyle(0xffffff, 0.8)
        orb.fillCircle(32, 32, 20)
        orb.fillStyle(0x87ffe4, 0.6)
        orb.fillCircle(26, 28, 14)
        orb.generateTexture('orb', 64, 64)
        orb.destroy()
    }

    createMoteTexture() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false })
        graphics.fillStyle(0xffffff, 1)
        graphics.fillCircle(4, 4, 4)
        graphics.generateTexture('mote', 8, 8)
        graphics.destroy()
    }

    createBackgroundSheets() {
        this.createGradientTexture('backdrop', 512, 512, 0x050714, 0x141b38, 0)

        const aurora = this.make.graphics({ x: 0, y: 0, add: false })
        const colors = [0x68d7ff, 0xff7bd8, 0x5ffad5]

        colors.forEach((color, index) => {
            aurora.fillStyle(color, 0.35)

            const path = new Phaser.Curves.Path(-10, 512 - index * 35)
            path.quadraticBezierTo(256, 360 - index * 50, 530, 512 - index * 110)
            path.lineTo(530, 512)
            path.lineTo(-10, 512)
            path.closePath()

            aurora.beginPath()
            path.draw(aurora)
            aurora.fillPath()
        })

        aurora.generateTexture('aurora', 540, 512)
        aurora.destroy()

        const stars = this.make.graphics({ x: 0, y: 0, add: false })
        for (let i = 0; i < 140; i += 1) {
            const alpha = Phaser.Math.FloatBetween(0.25, 0.9)
            stars.fillStyle(0xffffff, alpha)
            const size = Phaser.Math.Between(1, 3)
            stars.fillCircle(Phaser.Math.Between(0, 512), Phaser.Math.Between(0, 512), size)
        }
        stars.generateTexture('stardust', 512, 512)
        stars.destroy()

        const mist = this.make.graphics({ x: 0, y: 0, add: false })
        for (let i = 0; i < 70; i += 1) {
            mist.fillStyle(0x7de1ff, 0.05)
            mist.fillEllipse(Phaser.Math.Between(0, 512), Phaser.Math.Between(0, 512), Phaser.Math.Between(120, 260), Phaser.Math.Between(40, 110))
        }
        mist.generateTexture('mist', 512, 512)
        mist.destroy()
    }

    createVignette() {
        const size = 512
        const texture = this.textures.createCanvas('vignette', size, size)
        const ctx = texture.context
        const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.18, size / 2, size / 2, size * 0.72)
        g.addColorStop(0, 'rgba(0, 0, 0, 0)')
        g.addColorStop(0.65, 'rgba(0, 0, 0, 0.12)')
        g.addColorStop(1, 'rgba(0, 0, 0, 0.65)')
        ctx.clearRect(0, 0, size, size)
        ctx.fillStyle = g
        ctx.fillRect(0, 0, size, size)
        texture.refresh()
    }

    createSpike() {
        const size = 48
        const graphics = this.make.graphics({ x: 0, y: 0, add: false })
        graphics.fillStyle(0xffc15f, 1)
        graphics.fillTriangle(0, size, size / 2, 0, size, size)
        graphics.generateTexture('spike', size, size)
        graphics.destroy()
    }

    createSlash() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false })
        graphics.lineStyle(5, 0xffffff, 0.9)
        graphics.beginPath()
        graphics.moveTo(0, 12)
        graphics.lineTo(64, 0)
        graphics.strokePath()
        graphics.generateTexture('slash', 72, 24)
        graphics.destroy()
    }

    createSilkDuelistPlayerTextures() {
        this.createSilkDuelistPlayerPoseTexture('player_idle', {
            headY: 0,
            lean: 0,
            cloakL: 0,
            cloakR: 0,
            hem: 0,
            swordY: 0,
        })

        this.createSilkDuelistPlayerPoseTexture('player_run1', {
            headY: -0.8,
            lean: 0.8,
            cloakL: -1.2,
            cloakR: 2.2,
            hem: 1.2,
            swordY: -0.8,
        })

        this.createSilkDuelistPlayerPoseTexture('player_run2', {
            headY: -0.2,
            lean: -0.6,
            cloakL: -0.3,
            cloakR: 1.0,
            hem: -0.6,
            swordY: 0.5,
        })

        this.createSilkDuelistPlayerPoseTexture('player_air', {
            headY: -1.2,
            lean: 0.2,
            cloakL: -1.8,
            cloakR: 2.8,
            hem: 2.0,
            swordY: -0.3,
        })

        this.createSilkDuelistPlayerPoseTexture('player_attack', {
            headY: -0.6,
            lean: 1.6,
            cloakL: -0.6,
            cloakR: 3.2,
            hem: 1.4,
            swordY: -1.0,
            attack: true,
        })

        // 兼容旧代码里可能还在用 'player'
        this.createSilkDuelistPlayerPoseTexture('player', {
            headY: 0,
            lean: 0,
            cloakL: 0,
            cloakR: 0,
            hem: 0,
            swordY: 0,
        })
    }

    createSilkDuelistPlayerPoseTexture(key, pose = {}) {
        if (this.textures.exists(key)) this.textures.remove(key)

        const { headY = 0, lean = 0, cloakL = 0, cloakR = 0, hem = 0, swordY = 0, attack = false } = pose
        const g = this.make.graphics({ x: 0, y: 0, add: false })
        const w = 36
        const h = 48

        // 背后细针剑
        g.lineStyle(1.6, 0xb9bfd3, 0.9)
        g.beginPath()
        g.moveTo(2, 45 + swordY)
        g.lineTo(33, 36 - swordY * 0.4)
        g.strokePath()
        g.fillStyle(0x8e95ab, 1)
        g.fillCircle(33, 36 - swordY * 0.4, 1.8)
        g.lineStyle(1, 0xcfd4e6, 0.95)
        g.strokeCircle(33, 36 - swordY * 0.4, 2.2)

        const hx = 14.5 + lean
        const hy = 15 + headY

        // 头部
        g.fillStyle(0xffffff, 1)
        g.fillTriangle(12 + lean, 10 + headY, 5 + lean, 1 + headY, 10 + lean, 17 + headY) // 左角
        g.fillTriangle(17 + lean, 10 + headY, 28 + lean, 0 + headY, 20 + lean, 19 + headY) // 右角
        g.fillEllipse(hx, hy, 16, 15)
        g.fillTriangle(10 + lean, 20 + headY, 19 + lean, 20 + headY, 14.5 + lean, 24 + headY)

        g.fillStyle(0x090909, 1)
        g.fillTriangle(10.2 + lean, 15.5 + headY, 12.9 + lean, 15.1 + headY, 11.1 + lean, 18.9 + headY)
        g.fillTriangle(15.0 + lean, 15.4 + headY, 17.9 + lean, 15.1 + headY, 16.1 + lean, 19.0 + headY)

        // 细颈
        g.fillStyle(0x2a1b2c, 1)
        g.fillTriangle(13.5 + lean, 22 + headY, 16.5 + lean, 22 + headY, 15 + lean, 25 + headY)

        // 披风（用参数做动态）
        g.fillStyle(0x7b3a51, 1)
        g.beginPath()
        g.moveTo(12 + lean, 24)
        g.lineTo(9 + cloakL + lean, 31)
        g.lineTo(7 + cloakL + lean, 39 + hem)
        g.lineTo(11 + lean, 37 + hem * 0.5)
        g.lineTo(13 + lean, 44 + hem)
        g.lineTo(16 + lean, 39 + hem * 0.4)
        g.lineTo(19 + lean, 45 + hem)
        g.lineTo(23 + lean, 38 + hem * 0.5)
        g.lineTo(26 + cloakR + lean, 41 + hem)
        g.lineTo(24 + cloakR + lean, 32)
        g.lineTo(21 + lean, 24)
        g.closePath()
        g.fillPath()

        g.fillStyle(0x5a2a3d, 1)
        g.beginPath()
        g.moveTo(13 + lean, 25)
        g.lineTo(11.5 + lean, 31)
        g.lineTo(10.5 + lean, 37 + hem * 0.5)
        g.lineTo(13.5 + lean, 35.5 + hem * 0.5)
        g.lineTo(15 + lean, 40 + hem * 0.5)
        g.lineTo(17 + lean, 35.2 + hem * 0.4)
        g.lineTo(19 + lean, 40.5 + hem * 0.6)
        g.lineTo(21.5 + lean, 35.8 + hem * 0.4)
        g.lineTo(22.7 + lean, 31.2)
        g.lineTo(20.5 + lean, 25)
        g.closePath()
        g.fillPath()

        g.lineStyle(1, 0x4b2232, 0.9)
        g.beginPath()
        g.moveTo(15 + lean, 25)
        g.lineTo(13 + lean, 41 + hem * 0.7)
        g.strokePath()
        g.beginPath()
        g.moveTo(16 + lean, 25)
        g.lineTo(16 + lean, 39 + hem * 0.5)
        g.strokePath()
        g.beginPath()
        g.moveTo(17 + lean, 25)
        g.lineTo(19 + lean, 42 + hem * 0.7)
        g.strokePath()

        g.lineStyle(1.1, 0x1a111b, 0.95)
        g.strokeEllipse(hx, hy, 16, 15)

        g.generateTexture(key, w, h)
        g.destroy()

        if (attack) {
            // 前探布料（攻击时披风外扬）
            g.fillStyle(0x8f4760, 1)
            g.fillTriangle(20 + lean, 26, 31 + lean, 29, 22 + lean, 34)

            // 面具前缘高光（“出刀瞬间”感觉）
            g.lineStyle(1.2, 0xfff6ff, 0.8)
            g.beginPath()
            g.moveTo(18 + lean, 14 + headY)
            g.lineTo(27 + lean, 11 + headY)
            g.strokePath()
        }
    }

    createBeetleMonsterTexture(key) {
        if (this.textures.exists(key)) return
        const g = this.make.graphics({ x: 0, y: 0, add: false })
        const w = 44
        const h = 32
        // --- 背部分节（深灰）---
        const segX = [14, 20, 26, 32, 37]
        const segW = [18, 16, 14, 12, 10]
        const segH = [20, 18, 16, 14, 12]
        const segColor = [0x3a3740, 0x34313a, 0x2f2c35, 0x2a2730, 0x26232b]
        for (let i = 0; i < segX.length; i++) {
            g.fillStyle(segColor[i], 1)
            g.fillEllipse(segX[i], 15, segW[i], segH[i])
        }
        // --- 头部（更圆更厚）---
        g.fillStyle(0x3f3b44, 1)
        g.fillEllipse(10, 18, 20, 20)
        // 头部高光
        g.fillStyle(0x5a555f, 0.35)
        g.fillEllipse(8, 15, 10, 8)
        // --- 腹甲（浅灰分节）---
        const bellyX = [15, 21, 27, 33]
        for (let i = 0; i < bellyX.length; i++) {
            g.fillStyle(0xd4cfd6, 1)
            g.fillEllipse(bellyX[i], 24, 9, 7)
        }
        // 尾端小腹甲
        g.fillStyle(0xd4cfd6, 1)
        g.fillTriangle(38, 24, 42, 22, 40, 27)
        // --- 背刺（白）---
        g.fillStyle(0xffffff, 1)
        g.fillTriangle(14, 7, 9, -1, 17, 6)
        g.fillTriangle(22, 5, 18, -3, 26, 4)
        g.fillTriangle(30, 6, 27, -2, 35, 5)
        g.fillTriangle(37, 9, 35, 1, 42, 8)
        // --- 头部“鼻孔/眼孔”黑点 ---
        g.fillStyle(0x0a0a0d, 1)
        g.fillEllipse(6, 23, 3, 4)
        g.fillEllipse(10, 24, 3, 4)
        // --- 外轮廓 ---
        g.lineStyle(2, 0x15131a, 1)
        g.strokeEllipse(10, 18, 20, 20)
        for (let i = 0; i < segX.length; i++) {
            g.strokeEllipse(segX[i], 15, segW[i], segH[i])
        }
        g.generateTexture(key, w, h)
        g.destroy()
    }

    createAttackFxTextures() {
        const drawQuadratic = (g, x0, y0, cx, cy, x1, y1, steps = 28) => {
            g.beginPath()
            g.moveTo(x0, y0)
            for (let i = 1; i <= steps; i++) {
                const t = i / steps
                const mt = 1 - t
                const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1
                const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1
                g.lineTo(x, y)
            }
            g.strokePath()
        }

        // 主斩光（亮）
        const core = this.make.graphics({ x: 0, y: 0, add: false })
        core.lineStyle(7, 0xffffff, 0.95)
        drawQuadratic(core, 6, 28, 54, -2, 110, 18)

        core.lineStyle(3, 0xffd9f7, 0.9)
        drawQuadratic(core, 10, 28, 56, 4, 106, 19)

        core.generateTexture('slash_main', 116, 36)
        core.destroy()

        // 外层辉光（青色）
        const echo = this.make.graphics({ x: 0, y: 0, add: false })
        echo.lineStyle(11, 0x7fe7ff, 0.35)
        drawQuadratic(echo, 5, 30, 54, 0, 112, 20)
        echo.generateTexture('slash_echo', 118, 40)
        echo.destroy()

        // 命中火花
        const spark = this.make.graphics({ x: 0, y: 0, add: false })
        spark.fillStyle(0xffffff, 1)
        spark.fillTriangle(16, 0, 21, 13, 11, 13)
        spark.fillTriangle(16, 32, 21, 19, 11, 19)
        spark.fillTriangle(0, 16, 13, 11, 13, 21)
        spark.fillTriangle(32, 16, 19, 11, 19, 21)
        spark.fillStyle(0x8fe9ff, 0.9)
        spark.fillCircle(16, 16, 4)
        spark.generateTexture('hit_spark', 32, 32)
        spark.destroy()

        // 冲击环
        const ring = this.make.graphics({ x: 0, y: 0, add: false })
        ring.lineStyle(3, 0xbef6ff, 0.9)
        ring.strokeCircle(20, 20, 14)
        ring.generateTexture('shock_ring', 40, 40)
        ring.destroy()
    }
}
