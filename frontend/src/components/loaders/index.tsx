import React from 'react';
import loadable from '@loadable/component';
import Loading from './ComponentLoader';

// Webpack 5 (>= 5.113) проверяет версию чанка при HMR и отклоняет загрузку
// ленивого чанка, собранного другой сборкой, например:
//   "Loaded chunk TarifsView is from another build, and the update failed (fail)"
// Это происходит, когда dev-сервер перезапускался, а вкладка браузера держит
// старый runtime.js. Полная перезагрузка подтягивает согласованные runtime и
// чанки, поэтому восстанавливаемся автоматически.
const isStaleChunkError = (error: unknown): boolean => {
    const message = error instanceof Error ? error.message : String(error);
    return message.includes('is from another build');
};

const Loader = (loader: any) =>
    loadable(
        async () => {
            try {
                return await loader();
            } catch (error) {
                if (isStaleChunkError(error)) {
                    window.location.reload();
                    // Возвращаем вечно ожидающий промис, чтобы перезагрузка успела
                    // завершиться, а UI остался на фолбэке.
                    return new Promise(() => {});
                }
                throw error;
            }
        },
        {
            fallback: <Loading />,
            timeout: 10000,
            /* devblock:start */
            delay: 1000
            /* devblock:end */
        }
    );

export default Loader;
