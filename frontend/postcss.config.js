module.exports = {
    plugins: [
        // Таргеты берутся из общего .browserslistrc (синхронизированы с MUI v9),
        // поэтому overrideBrowserslist здесь не задаётся.
        require('autoprefixer')(),
        require('cssnano')()
    ]
};
