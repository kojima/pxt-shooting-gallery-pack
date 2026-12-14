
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
     * スプライトから射的の弾を発射する
     */
    //% block="スプライト%sprite=variables_get(mySprite) から射的の弾を発射する タイプ: %kind=spritekind フレーム %frames=animation_editor 間隔 (ms) %frameInterval=timePicker"
    //% kind.defl=Bullet
    //% frameInterval.defl = 500
    //% group="射的"
    //% weight=100
    export function shootBullet(sprite: Sprite, kind: number, frames: Image[], frameInterval: number) {
        const s = sprites.create(frames.length > 0 ? frames[0] : img``, kind);
        s.setPosition(sprite.x, sprite.y);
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
     * ステータスバーをスプライトに設定する
     */
    //% block="ステータスバーをスプライト%sprite=variables_get(mySprite) に設定する || (幅: %width , 高さ: %height, オフセット: %offset, 前景色: %fill, 背景色: %background, 遷移色: %transition)"
    //% expandableArgumentMode="toggle"
    //% inlineInputMode=inline
    //% width.defl=20
    //% height.defl=4
    //% offset.defl=4
    //% fill.defl=7
    //% background.defl=2
    //% transition.defl=3
    //% fill.shadow=colorindexpicker
    //% background.shadow=colorindexpicker
    //% transition.shadow=colorindexpicker
    //% group="ステータスバー"
    //% weight=94
    export function setStatusBarToSprite(sprite: Sprite, width: number = 20, height: number = 4, offset: number = 4, fill: number = 7, background: number = 2, transition: number = 3) {
        let statusbar = statusbars.create(width, height, StatusBarKind.Health);
        statusbar.attachToSprite(sprite);
        statusbar.setOffsetPadding(0, offset);
        statusbar.setStatusBarFlag(StatusBarFlag.SmoothTransition, true);
        statusbar.setColor(fill, background, transition);
        statusbar.z = sprite.z;
    }

    /**
     * スプライトのステータスバーの値を変える
     */
    //% block="スプライト%sprite=variables_get(mySprite) のステータスバーの値を%value だけ変える"
    //% value.defl=-10
    //% group="ステータスバー"
    //% weight=92
    export function changeStatusBarValue(sprite: Sprite, value: number = -10) {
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
     * ステータスバーがゼロになったとき
     */
    //% block="ステータスバーがゼロになったとき"
    //% draggableParameters="reporter"
    //% group="ステータスバー"
    //% weight=91
    export function onStatusBarZero(handler: (sprite: Sprite, kind: number) => void) {
        const dataKey = `${stateNamespace}_on_status_value_zero`;
        let handlers = game.currentScene().data[dataKey] as ((sprite: Sprite, spriteKind: number) => void)[];
        if (!handlers) {
            handlers = game.currentScene().data[dataKey] = [] as ((sprite: Sprite, spriteKind: number) => void)[];
        }
        handlers.push(handler);
    }

    statusbars.onZero(StatusBarKind.Health, (statusbar: StatusBarSprite) => {
        const dataKey = `${stateNamespace}_on_status_value_zero`;
        const handlers = (game.currentScene().data[dataKey] || []) as ((sprite: Sprite, spriteKind: number) => void)[]
        for (let i = 0; i < handlers.length; i++) {
            const handler = handlers[i];
            const sprite = statusbar.spriteAttachedTo();
            handler(sprite, sprite.kind());
        }
    })

    /**
     * スプライトのステータスバーの値を取得する
     */
    //% block="%sprite=variables_get(mySprite) のステータスバーの値"
    //% weight=90
    export function getStatusValue(sprite: Sprite): number {
        const s = statusbars.getStatusBarAttachedTo(StatusBarKind.Health, sprite);
        return s.value;
    }
}
