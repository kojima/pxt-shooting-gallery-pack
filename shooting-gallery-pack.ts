
/**
* このファイルを使って、独自の関数やブロックを定義してください。
* 詳しくはこちらを参照してください：https://arcade.makecode.com/blocks/custom
*/

/**
 * Shooting gallery blocks
 */
//% weight=100 color=#0fbc11 icon="\uf05b" block="射的パック"
namespace shooting_gallery {
    const stateNamespace = "__shooting_gallery_pack";

    /**
     * 射的の弾を発射する
     */
    //% block="射的の弾を発射する 位置 x: %x y: %y タイプ: %kind=spritekind フレーム %frames=animation_editor 間隔 (ms) %frameInterval=timePicker"
    //% kind.defl=Bullet
    //% x.defl = 0
    //% y.defl = 0
    //% frameInterval.defl = 500
    //% group="射的"
    //% weight=100
    export function shootBullet(x: number, y: number, kind: number, frames: Image[], frameInterval: number) {
        const s = sprites.create(frames.length > 0 ? frames[0] : img``, kind);
        s.setPosition(x, y);
        animation.runImageAnimation(s, frames, frameInterval, false);
        control.setInterval(
            () => {
                const dataKey = `${stateNamespace}_on_bullet_reaches_to_very_back`;
                const handlers = (game.currentScene().data[dataKey] || []) as ((sprite: Sprite) => void)[]
                for (let i = 0; i < handlers.length; i++) {
                    const handler = handlers[i];
                    handler(s);
                }
            },
            frameInterval * (frames.length - 1),
            control.IntervalMode.Timeout
        );
        control.setInterval(
            () => {
                sprites.destroy(s);
            },
            frameInterval * frames.length,
            control.IntervalMode.Timeout
        );
    }

    /**
     * 射的の弾が一番奥に達したとき
     */
    //% block="射的の弾が一番奥に達したとき"
    //% draggableParameters="reporter"
    //% group="射的"
    //% weight=99
    export function onBulletReachesToVeryBack(handler: (sprite: Sprite) => void) {
        const dataKey = `${stateNamespace}_on_bullet_reaches_to_very_back`;
        let handlers = game.currentScene().data[dataKey] as ((sprite: Sprite) => void)[];
        if (!handlers) {
            handlers = game.currentScene().data[dataKey] = [] as ((sprite: Sprite) => void)[];
        }
        handlers.push(handler);
    }

    /**
     * HPステータスバーをスプライトに設定する
     */
    //% block="HPステータスバーをスプライト%sprite=variables_get(mySprite) に設定する || (幅: %width , 高さ: %height, オフセット: %offset, 前景色: %fill, 背景色: %background, 遷移色: %transition)"
    //% expandableArgumentMode="toggle"
    //% inlineInputMode=inline
    //% width.defl=20
    //% height.defl=4
    //% offset.defl=4
    //% fill.shadow=colorindexpicker
    //% background.shadow=colorindexpicker
    //% transition.shadow=colorindexpicker
    //% group="HPステータスバー"
    //% weight=94
    export function setHPStatusBarToSprite(sprite: Sprite, width: number = 20, height: number = 4, offset: number = 4, fill: number = 0, background: number = 1, transition: number = 2) {
        let statusbar = statusbars.create(width, height, StatusBarKind.Health)
        statusbar.attachToSprite(sprite)
        statusbar.setOffsetPadding(0, offset)
        statusbar.setStatusBarFlag(StatusBarFlag.SmoothTransition, true)
        statusbar.setColor(fill, background, transition)
    }

    /**
     * スプライトのHPステータスバーの値を変える
     */
    //% block="スプライト%sprite=variables_get(mySprite) のHPステータスバーの値を%value だけ変える"
    //% value.defl=-10
    //% group="HPステータスバー"
    //% weight=92
    export function changeHPStatusBarValue(sprite: Sprite, value: number = -10) {
        const statusbar = statusbars.getStatusBarAttachedTo(StatusBarKind.Health, sprite);
        if (statusbar) {
            if (value > 0) {
                statusbar.value = Math.min(100, statusbar.value + value);
            } else {
                statusbar.value = Math.max(0, statusbar.value + value);
            }
        }
    }

    /**
     * HPステータスバーがゼロになったとき
     */
    //% block="HPステータスバーがゼロになったとき"
    //% draggableParameters="reporter"
    //% group="HPステータスバー"
    //% weight=91
    export function onHPStatusBarZero(handler: (sprite: Sprite, kind: number) => void) {
        const dataKey = `${stateNamespace}_on_hp_zero`;
        let handlers = game.currentScene().data[dataKey] as ((sprite: Sprite, spriteKind: number) => void)[];
        if (!handlers) {
            handlers = game.currentScene().data[dataKey] = [] as ((sprite: Sprite, spriteKind: number) => void)[];
        }
        handlers.push(handler);
    }

    statusbars.onZero(StatusBarKind.Health, (statusbar: StatusBarSprite) => {
        const dataKey = `${stateNamespace}_on_hp_zero`;
        const handlers = (game.currentScene().data[dataKey] || []) as ((sprite: Sprite, spriteKind: number) => void)[]
        for (let i = 0; i < handlers.length; i++) {
            const handler = handlers[i];
            const sprite = statusbar.spriteAttachedTo();
            handler(sprite, sprite.kind());
        }
    })

    /**
     * スプライトのHPを取得する
     */
    //% block="%sprite1=variables_get(mySprite) のHPの値"
    //% weight=90
    export function getHpStatusValue(sprite: Sprite): number {
        const s = statusbars.getStatusBarAttachedTo(StatusBarKind.Health, sprite);
        return s.value;
    }
}
