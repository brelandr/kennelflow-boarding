<?php
/**
 * KennelFlow_Boarding public helpers.
 *
 * @package KennelFlow_Boarding
 */

defined( 'ABSPATH' ) || exit;

/**
 * Script dependencies for Boarding React bundles that externalize React to WordPress core.
 *
 * Requires WordPress 6.6+ (`react-jsx-runtime` handle).
 *
 * @return string[]
 */
function kennelflow_boarding_react_script_dependencies() {
	return array( 'wp-element', 'react', 'react-dom', 'react-jsx-runtime' );
}

/**
 * Top-level Front Desk admin menu slug (`add_menu_page` / CPT `show_in_menu` parent).
 *
 * @return string
 */
function kennelflow_boarding_get_front_desk_menu_slug() {
	return (string) kennelflow_boarding_apply_filters( 'front_desk_menu_slug', 'kennelpress-desk' );
}

/**
 * Admin `$hook_suffix` / screen id fragment for a Front Desk submenu page.
 *
 * @param string $page_slug Submenu slug passed to `add_submenu_page`.
 * @return string
 */
function kennelflow_boarding_get_front_desk_page_hook_suffix( $page_slug ) {
	return kennelflow_boarding_get_front_desk_menu_slug() . '_page_' . $page_slug;
}

/**
 * @return string
 */
function kennelpress_get_front_desk_menu_slug() {
	return kennelflow_boarding_get_front_desk_menu_slug();
}

/**
 * @param string $page_slug Submenu slug.
 * @return string
 */
function kennelpress_get_front_desk_page_hook_suffix( $page_slug ) {
	return kennelflow_boarding_get_front_desk_page_hook_suffix( $page_slug );
}

/**
 * Plugins screen: Live demo (full KennelFlow suite on InstaWP) and Get Premium links.
 *
 * @return void
 */
function kennelflow_boarding_register_suite_demo_links() {
	if ( ! function_exists( 'ltkf_register_suite_demo_plugin_links' ) ) {
		$core_helper = WP_PLUGIN_DIR . '/kennelflow-core/includes/plugin-suite-demo-links.php';
		if ( is_readable( $core_helper ) ) {
			require_once $core_helper;
		}
	}

	if ( function_exists( 'ltkf_register_suite_demo_plugin_links' ) ) {
		ltkf_register_suite_demo_plugin_links(
			KENNELFLOW_BOARDING_PLUGIN_BASENAME,
			'kennelflow-boarding',
			'kennelflow-boarding-pro/kennelflow-boarding-pro.php'
		);
	}
}

add_action( 'plugins_loaded', 'kennelflow_boarding_register_suite_demo_links', 2 );
