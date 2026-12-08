<?php
/**
 * Register KennelFlow_Boarding-owned post types (Hub pets/locations come from KennelFlow Core).
 *
 * Pet profiles and physical locations use Core (`kf_pet`, `kf_location`). KennelFlow_Boarding only
 * registers kennels (Hub) and bookings (Front Desk menu).
 *
 * @package KennelFlow_Boarding
 */

defined( 'ABSPATH' ) || exit;

/**
 * Class KennelFlow_Boarding_Post_Types
 */
class KennelFlow_Boarding_Post_Types {

	/**
	 * Register on init.
	 *
	 * @return void
	 */
	public static function register() {
		self::register_kennel();
		self::register_booking();

		/*
		 * Boarding CPTs stay in REST for the block editor / staff tools, but must not be
		 * anonymously listable (public => false does not gate /wp/v2 published reads).
		 */
		add_filter( 'rest_pre_dispatch', array( __CLASS__, 'guard_boarding_cpt_rest' ), 10, 3 );

		/**
		 * Fires after Kennel Press post types are registered.
		 *
		 * @since 0.1.0
		 */
		kennelflow_boarding_do_action( 'after_register_post_types' );
	}

	/**
	 * Whether the current user may access Boarding CPT routes under `/wp/v2/kennelpress-*`.
	 *
	 * Curated public catalogs use `/kennelflow-boarding/v1/kennels` and `/locations`.
	 *
	 * @since 0.2.10
	 *
	 * @return bool
	 */
	public static function current_user_can_access_boarding_cpt_rest() {
		$allowed = current_user_can( 'edit_posts' );

		/**
		 * Filter who may read/write Boarding kennels/bookings via core REST.
		 * Dual-fired as `kennelpress_cpt_rest_allowed` and `kennelflow_boarding_cpt_rest_allowed`.
		 *
		 * @since 0.2.10
		 *
		 * @param bool $allowed Default: users with `edit_posts` (staff / editors).
		 */
		return (bool) kennelflow_boarding_apply_filters( 'cpt_rest_allowed', $allowed );
	}

	/**
	 * Block unauthenticated / non-staff access to `/wp/v2/kennelpress-kennels` and bookings.
	 *
	 * @since 0.2.10
	 *
	 * @param mixed           $result  Response to replace the requested. Default null.
	 * @param WP_REST_Server  $server  Server instance.
	 * @param WP_REST_Request $request Request used to generate the response.
	 * @return mixed|WP_Error
	 */
	public static function guard_boarding_cpt_rest( $result, $server, $request ) {
		unset( $server );

		if ( null !== $result ) {
			return $result;
		}

		if ( ! $request instanceof WP_REST_Request ) {
			return $result;
		}

		$route = (string) $request->get_route();
		// WordPress matches REST routes case-insensitively, so this pattern must too.
		if ( ! preg_match( '#^/wp/v2/kennelpress-(kennels|bookings)(/|$)#i', $route ) ) {
			return $result;
		}

		if ( 'OPTIONS' === $request->get_method() ) {
			return $result;
		}

		if ( self::current_user_can_access_boarding_cpt_rest() ) {
			return $result;
		}

		return new WP_Error(
			'rest_forbidden',
			__( 'Sorry, you are not allowed to access KennelFlow Boarding kennels or bookings via the REST API.', 'kennelflow-boarding' ),
			array( 'status' => rest_authorization_required_code() )
		);
	}

	/**
	 * Kennels / runs CPT (assign Hub location via `_kennelpress_location_id` meta → `kf_location` CPT).
	 *
	 * @return void
	 */
	protected static function register_kennel() {
		$labels = array(
			'name'               => __( 'Kennels', 'kennelflow-boarding' ),
			'singular_name'      => __( 'Kennel', 'kennelflow-boarding' ),
			'add_new_item'       => __( 'Add New Kennel', 'kennelflow-boarding' ),
			'edit_item'          => __( 'Edit Kennel', 'kennelflow-boarding' ),
			'new_item'           => __( 'New Kennel', 'kennelflow-boarding' ),
			'view_item'          => __( 'View Kennel', 'kennelflow-boarding' ),
			'search_items'       => __( 'Search Kennels', 'kennelflow-boarding' ),
			'not_found'          => __( 'No kennels found', 'kennelflow-boarding' ),
			'not_found_in_trash' => __( 'No kennels found in Trash', 'kennelflow-boarding' ),
			'menu_name'          => __( 'Kennels', 'kennelflow-boarding' ),
		);

		$args = array(
			'labels'          => $labels,
			'public'          => false,
			'show_ui'         => true,
			'show_in_menu'    => function_exists( 'ltkf_get_hub_menu_slug' ) ? ltkf_get_hub_menu_slug() : 'edit.php?post_type=kf_pet',
			'menu_icon'       => 'dashicons-admin-home',
			'capability_type' => 'post',
			'map_meta_cap'    => true,
			'supports'        => array( 'title', 'editor' ),
			'has_archive'     => false,
			'show_in_rest'    => true,
			'rest_base'       => 'kennelpress-kennels',
			'rewrite'         => false,
		);

		register_post_type( 'kennelpress_kennel', $args );
	}

	/**
	 * Bookings CPT.
	 *
	 * @return void
	 */
	protected static function register_booking() {
		$labels = array(
			'name'               => __( 'Bookings', 'kennelflow-boarding' ),
			'singular_name'      => __( 'Booking', 'kennelflow-boarding' ),
			'add_new_item'       => __( 'Add New Booking', 'kennelflow-boarding' ),
			'edit_item'          => __( 'Edit Booking', 'kennelflow-boarding' ),
			'new_item'           => __( 'New Booking', 'kennelflow-boarding' ),
			'view_item'          => __( 'View Booking', 'kennelflow-boarding' ),
			'search_items'       => __( 'Search Bookings', 'kennelflow-boarding' ),
			'not_found'          => __( 'No bookings found', 'kennelflow-boarding' ),
			'not_found_in_trash' => __( 'No bookings found in Trash', 'kennelflow-boarding' ),
			'menu_name'          => __( 'Kennel bookings', 'kennelflow-boarding' ),
		);

		$args = array(
			'labels'          => $labels,
			'public'          => false,
			'show_ui'         => true,
			'show_in_menu'    => function_exists( 'kennelpress_get_front_desk_menu_slug' ) ? kennelpress_get_front_desk_menu_slug() : ( function_exists( 'ltkf_get_hub_menu_slug' ) ? ltkf_get_hub_menu_slug() : 'edit.php?post_type=kf_pet' ),
			'capability_type' => 'kennelflow_boarding_booking',
			'map_meta_cap'    => true,
			'supports'        => array( 'title', 'editor' ),
			'has_archive'     => false,
			'show_in_rest'    => true,
			'rest_base'       => 'kennelpress-bookings',
			'rewrite'         => false,
		);

		register_post_type( 'kennelpress_booking', $args );
	}
}
