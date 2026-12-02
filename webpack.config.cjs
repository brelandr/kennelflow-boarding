/**
 * Mobile Report Card PWA bundle (React).
 *
 * @package KennelPress
 */

const path = require( 'path' );

const isProd = 'production' === process.env.NODE_ENV;

module.exports = {
	mode: isProd ? 'production' : 'development',
	entry: './src/pwa-report-card.js',
	output: {
		path: path.resolve( __dirname, 'build' ),
		filename: 'pwa-report-card.js',
	},
	module: {
		rules: [
			{
				test: /\.jsx?$/,
				exclude: /node_modules/,
				use: {
					loader: 'babel-loader',
					options: {
						presets: [
							[ '@babel/preset-env', { targets: 'defaults' } ],
							[ '@babel/preset-react', { runtime: 'automatic' } ],
						],
					},
				},
			},
			{
				test: /\.css$/,
				use: [ 'style-loader', 'css-loader' ],
			},
		],
	},
	resolve: {
		extensions: [ '.js', '.jsx' ],
	},
	// WordPress provides React via script handles (react / react-dom / react-jsx-runtime).
	externals: {
		react: 'React',
		'react-dom': 'ReactDOM',
		'react-dom/client': 'ReactDOM',
		'react/jsx-runtime': 'ReactJSXRuntime',
		'react/jsx-dev-runtime': 'ReactJSXRuntime',
	},
	performance: {
		hints: false,
	},
	devtool: isProd ? false : 'eval-source-map',
};
