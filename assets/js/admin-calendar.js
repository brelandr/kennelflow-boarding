/**
 * Kennel Press admin: load bookings for a local-time range via REST; quick confirm from calendar.
 * Range inputs and table cells use the WordPress site timezone; REST still queries UTC.
 */
(function () {
	'use strict';

	function qs(id) {
		return document.getElementById(id);
	}

	function esc(s) {
		var d         = document.createElement('div');
		d.textContent = s;
		return d.innerHTML;
	}

	function cfg() {
		return window.kennelflowBoardingCalendar || {};
	}

	function siteTz() {
		var tz = cfg().siteTimezone;
		return tz && typeof tz === 'string' && tz.trim() ? tz.trim() : 'UTC';
	}

	function i18n(key, fallback) {
		var map = cfg().i18n || {};
		return map[key] || fallback;
	}

	/**
	 * Local wall-clock MySQL → UTC MySQL for REST range query.
	 *
	 * @param {string} localMysql
	 * @return {string}
	 */
	function localMysqlToUtcMysql(localMysql) {
		var raw = String(localMysql || '').trim().replace('T', ' ');
		if (!raw) {
			return '';
		}
		if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(raw)) {
			raw += ':00';
		}
		if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) {
			return raw;
		}
		var parts = raw.split(/[- :]/);
		var y = parseInt(parts[0], 10);
		var m = parseInt(parts[1], 10) - 1;
		var d = parseInt(parts[2], 10);
		var h = parseInt(parts[3], 10);
		var mi = parseInt(parts[4], 10);
		var s = parseInt(parts[5], 10);
		var tz = siteTz();
		try {
			var probe = new Date(Date.UTC(y, m, d, h, mi, s));
			var fmt = new Intl.DateTimeFormat('en-US', {
				timeZone: tz,
				year: 'numeric',
				month: '2-digit',
				day: '2-digit',
				hour: '2-digit',
				minute: '2-digit',
				second: '2-digit',
				hour12: false,
			});
			var asLocal = fmt.formatToParts(probe);
			var get = function (type) {
				var p = asLocal.find(function (x) {
					return x.type === type;
				});
				return p ? parseInt(p.value, 10) : 0;
			};
			var ly = get('year');
			var lm = get('month');
			var ld = get('day');
			var lh = get('hour');
			if (lh === 24) {
				lh = 0;
			}
			var lmi = get('minute');
			var ls = get('second');
			var desired = Date.UTC(y, m, d, h, mi, s);
			var shown = Date.UTC(ly, lm - 1, ld, lh, lmi, ls);
			var utcMs = probe.getTime() + (desired - shown);
			var u = new Date(utcMs);
			var pad = function (n) {
				return String(n).padStart(2, '0');
			};
			return (
				u.getUTCFullYear() +
				'-' +
				pad(u.getUTCMonth() + 1) +
				'-' +
				pad(u.getUTCDate()) +
				' ' +
				pad(u.getUTCHours()) +
				':' +
				pad(u.getUTCMinutes()) +
				':' +
				pad(u.getUTCSeconds())
			);
		} catch (e) {
			void e;
			return raw;
		}
	}

	/**
	 * @param {string} mysqlUtc
	 * @return {string}
	 */
	function formatUtcMysqlLocal(mysqlUtc) {
		if (!mysqlUtc || typeof mysqlUtc !== 'string') {
			return '—';
		}
		var t = mysqlUtc.includes('T') ? mysqlUtc : mysqlUtc.replace(' ', 'T');
		var d = new Date(t.endsWith('Z') ? t : t + 'Z');
		if (Number.isNaN(d.getTime())) {
			return mysqlUtc;
		}
		try {
			return d.toLocaleString(undefined, { timeZone: siteTz() });
		} catch (e) {
			void e;
			return d.toLocaleString();
		}
	}

	function patchStatus(bookingId, status, onDone) {
		if (!cfg().restUrl) {
			onDone(new Error('Missing config'));
			return;
		}
		var url = cfg().restUrl.replace(/\/?$/, '/') + encodeURIComponent(String(bookingId));
		fetch(url, {
			method: 'PATCH',
			credentials: 'same-origin',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': cfg().nonce,
			},
			body: JSON.stringify({ status: status }),
		})
			.then(function (r) {
				if (!r.ok) {
					throw new Error('HTTP ' + r.status);
				}
				return r.json();
			})
			.then(function () {
				onDone(null);
			})
			.catch(function (err) {
				onDone(err instanceof Error ? err : new Error(String(err)));
			});
	}

	function actionButtons(b) {
		var status = String(b.status || 'pending');
		var html   = '';
		if (status === 'pending' || status === 'pending_payment') {
			html +=
				'<button type="button" class="button button-small kennelflow-boarding-cal-confirm" data-id="' +
				esc(String(b.id)) +
				'">Confirm</button> ';
		}
		if (status === 'confirmed') {
			html +=
				'<button type="button" class="button button-small kennelflow-boarding-cal-checkin" data-id="' +
				esc(String(b.id)) +
				'">Check in</button> ';
		}
		return html;
	}

	function bindActionButtons(root) {
		root.querySelectorAll('.kennelflow-boarding-cal-confirm').forEach(function (btn) {
			btn.addEventListener('click', function () {
				var id = btn.getAttribute('data-id');
				btn.disabled = true;
				patchStatus(id, 'confirmed', function (err) {
					if (err) {
						btn.disabled = false;
						window.alert('Could not confirm booking.');
						return;
					}
					loadCalendar();
				});
			});
		});
		root.querySelectorAll('.kennelflow-boarding-cal-checkin').forEach(function (btn) {
			btn.addEventListener('click', function () {
				var id = btn.getAttribute('data-id');
				btn.disabled = true;
				patchStatus(id, 'checked_in', function (err) {
					if (err) {
						btn.disabled = false;
						window.alert('Could not check in booking.');
						return;
					}
					loadCalendar();
				});
			});
		});
	}

	function loadCalendar() {
		var root  = qs('kennelflow-boarding-calendar-root');
		var start = qs('kennelflow-boarding-cal-start');
		var end   = qs('kennelflow-boarding-cal-end');
		if (!root || !start || !end || !cfg().restUrl) {
			return;
		}
		root.innerHTML = '<p>' + esc('…') + '</p>';

		var startUtc = localMysqlToUtcMysql(start.value.trim());
		var endUtc   = localMysqlToUtcMysql(end.value.trim());

		var url =
			cfg().restUrl +
			'?start=' +
			encodeURIComponent(startUtc) +
			'&end=' +
			encodeURIComponent(endUtc);

		fetch(url, {
			credentials: 'same-origin',
			headers: {
				'X-WP-Nonce': cfg().nonce,
			},
		})
			.then(function (r) {
				if (!r.ok) {
					throw new Error('HTTP ' + r.status);
				}
				return r.json();
			})
			.then(function (data) {
				var rows = data.bookings || [];
				if (!rows.length) {
					root.innerHTML = '<p><em>' + esc(i18n('empty', 'No bookings in range.')) + '</em></p>';
					return;
				}
				var html = '<table class="widefat striped"><thead><tr>';
				html +=
					'<th>' +
					esc(i18n('colId', 'ID')) +
					'</th><th>' +
					esc(i18n('colPet', 'Pet')) +
					'</th><th>' +
					esc(i18n('colKennel', 'Kennel')) +
					'</th><th>' +
					esc(i18n('colStart', 'Start')) +
					'</th><th>' +
					esc(i18n('colEnd', 'End')) +
					'</th><th>' +
					esc(i18n('colStatus', 'Status')) +
					'</th><th>' +
					esc(i18n('colActions', 'Actions')) +
					'</th>';
				html += '</tr></thead><tbody>';
				rows.forEach(function (b) {
					html += '<tr>';
					html += '<td>' + esc(String(b.id)) + '</td>';
					html += '<td>' + esc(b.pet_title || '') + '</td>';
					html += '<td>' + esc(b.kennel_title || '') + '</td>';
					html += '<td>' + esc(formatUtcMysqlLocal(b.start_gmt || '')) + '</td>';
					html += '<td>' + esc(formatUtcMysqlLocal(b.end_gmt || '')) + '</td>';
					html += '<td>' + esc(b.status || '') + '</td>';
					html += '<td>' + actionButtons(b) + '</td>';
					html += '</tr>';
				});
				html += '</tbody></table>';
				root.innerHTML = html;
				bindActionButtons(root);
			})
			.catch(function () {
				root.innerHTML =
					'<p class="notice notice-error"><span>' +
					esc(i18n('loadError', 'Could not load bookings.')) +
					'</span></p>';
			});
	}

	document.addEventListener('DOMContentLoaded', function () {
		var btn = qs('kennelflow-boarding-cal-load');
		if (btn) {
			btn.addEventListener('click', loadCalendar);
		}
		loadCalendar();
	});
})();
