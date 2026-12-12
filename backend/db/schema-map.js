/**
 * Centralised mapping between the legacy JSON collection API and the
 * PostgreSQL schema. Each entry describes:
 *   - collection: filename used by callers (with or without `.json`)
 *   - table:      target SQL table name
 *   - columns:    structured columns and their JS field names
 *   - extra:      whether this table has an `extra` JSONB column for
 *                 fields outside the structured set
 *
 * Columns are objects of form { js: 'imageUrl', sql: 'image_url', type: 'text' }
 *   - type is one of: 'text', 'int', 'numeric', 'bool', 'jsonb', 'date', 'timestamp'
 *
 * The driver uses this map to:
 *   - convert camelCase JS objects to snake_case rows on write
 *   - convert rows back to camelCase JS objects on read
 *   - merge `extra` JSONB into the returned object so legacy callers see all fields
 */

const T = (js, sql, type = 'text') => ({ js, sql, type });

export const COLLECTION_MAP = {
    'users': {
        table: 'users',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('email', 'email'),
            T('password', 'password'),
            T('phone', 'phone'),
            T('role', 'role'),
            T('avatarUrl', 'avatar_url'),
            T('bio', 'bio'),
            T('authProvider', 'auth_provider'),
            T('following', 'following', 'jsonb'),
            T('followers', 'followers', 'jsonb'),
            T('createdAt', 'created_at', 'timestamp'),
        ],
        extra: true,
    },
    'temples': {
        table: 'temples',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('location', 'location'),
            T('history', 'history'),
            T('imageUrl', 'image_url'),
            T('lat', 'lat', 'numeric'),
            T('lng', 'lng', 'numeric'),
            T('crowdLevel', 'crowd_level'),
            T('darshanTimings', 'darshan_timings'),
            T('deity', 'deity'),
            T('tags', 'tags', 'jsonb'),
            T('estimatedCost', 'estimated_cost', 'int'),
            T('estimatedDays', 'estimated_days', 'int'),
            T('featuredOrder', 'featured_order', 'int'),
        ],
        extra: true,
    },
    'poojas': {
        table: 'poojas',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('description', 'description'),
            T('cost', 'cost', 'int'),
            T('duration', 'duration'),
            T('imageUrl', 'image_url'),
            T('serviceType', 'service_type'),
            T('templeIds', 'temple_ids', 'jsonb'),
            T('deity', 'deity'),
            T('benefits', 'benefits', 'jsonb'),
            T('samagri', 'samagri', 'jsonb'),
            T('procedure', 'procedure'),
            T('isOnline', 'is_online', 'bool'),
        ],
        extra: true,
    },
    'yatras': {
        table: 'yatras',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('description', 'description'),
            T('itinerary', 'itinerary', 'jsonb'),
            T('imageUrl', 'image_url'),
            T('tiers', 'tiers', 'jsonb'),
            T('durationDays', 'duration_days', 'int'),
            T('groupSize', 'group_size'),
        ],
        extra: true,
    },
    'events': {
        table: 'events',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('description', 'description'),
            T('dates', 'dates'),
            T('location', 'location'),
            T('imageUrl', 'image_url'),
            T('crowdLevel', 'crowd_level'),
        ],
        extra: true,
    },
    'festivals': {
        table: 'festivals',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('date', 'date'),
            T('description', 'description'),
            T('imageUrl', 'image_url'),
        ],
        extra: true,
    },
    'books': {
        table: 'books',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('description', 'description'),
            T('imageUrl', 'image_url'),
            T('contentKey', 'content_key'),
            T('tags', 'tags', 'jsonb'),
        ],
        extra: true,
    },
    'pandits': {
        table: 'pandits',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('location', 'location'),
            T('specialization', 'specialization'),
            T('specialties', 'specialties', 'jsonb'),
            T('services', 'services', 'jsonb'),
            T('experience', 'experience', 'int'),
            T('rating', 'rating', 'numeric'),
            T('cost', 'cost', 'int'),
            T('imageUrl', 'image_url'),
            T('status', 'status'),
            T('availability', 'availability', 'jsonb'),
            T('coordinates', 'coordinates', 'jsonb'),
            T('isRural', 'is_rural', 'bool'),
            T('transportCostPerKm', 'transport_cost_per_km', 'int'),
            T('eventId', 'event_id', 'int'),
        ],
        extra: true,
    },
    'products': {
        table: 'products',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('desc', 'description'),
            T('price', 'price', 'numeric'),
            T('type', 'category'),
            T('imageUrl', 'image_url'),
            T('inStock', 'in_stock', 'bool'),
            T('rating', 'rating', 'numeric'),
            T('origin', 'origin'),
            T('ecoCertified', 'eco_certified', 'bool'),
            T('satvikVerified', 'satvik_verified', 'bool'),
        ],
        extra: true,
    },
    'remote_sevas': {
        table: 'remote_sevas',
        columns: [
            T('id', 'id', 'int'),
            T('templeId', 'temple_id', 'int'),
            T('templeName', 'temple_name'),
            T('templeLocation', 'temple_location'),
            T('name', 'name'),
            T('description', 'description'),
            T('category', 'category'),
            T('cost', 'cost', 'int'),
            T('duration', 'duration'),
            T('poojaId', 'pooja_id', 'int'),
            T('isRuralTemple', 'is_rural_temple', 'bool'),
            T('deliverables', 'deliverables', 'jsonb'),
            T('panditIds', 'pandit_ids', 'jsonb'),
            T('imageUrl', 'image_url'),
        ],
        extra: true,
    },
    'pending_temples': {
        table: 'pending_temples',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('location', 'location'),
            T('deity', 'deity'),
            T('description', 'description'),
            T('imageUrl', 'image_url'),
            T('lat', 'lat', 'numeric'),
            T('lng', 'lng', 'numeric'),
            T('crowdLevel', 'crowd_level'),
            T('submittedBy', 'submitted_by'),
            T('submittedByUserId', 'submitted_by_user_id', 'int'),
            T('status', 'status'),
            T('estimatedCost', 'estimated_cost', 'int'),
            T('estimatedDays', 'estimated_days', 'int'),
        ],
        extra: true,
    },
    'pending_pandits': {
        table: 'pending_pandits',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('specialization', 'specialization'),
            T('phone', 'phone'),
            T('location', 'location'),
            T('submittedByUserId', 'submitted_by_user_id', 'int'),
            T('status', 'status'),
            T('rating', 'rating', 'numeric'),
        ],
        extra: true,
    },
    'bookings': {
        table: 'bookings',
        columns: [
            T('id', 'id', 'int'),
            T('userId', 'user_id', 'int'),
            T('userName', 'user_name'),
            T('userEmail', 'user_email'),
            T('type', 'type'),
            T('itemId', 'item_id', 'int'),
            T('itemName', 'item_name'),
            T('cost', 'cost', 'int'),
            T('bookingDate', 'booking_date', 'timestamp'),
            T('timeSlot', 'time_slot'),
            T('details', 'details', 'jsonb'),
            T('tierName', 'tier_name'),
            T('duration', 'duration', 'int'),
            T('status', 'status'),
            T('cancelledAt', 'cancelled_at', 'timestamp'),
            T('cancelReason', 'cancel_reason'),
            T('rescheduledAt', 'rescheduled_at', 'timestamp'),
            T('timestamp', 'created_at', 'timestamp'),
        ],
        extra: true,
    },
    'posts': {
        table: 'posts',
        columns: [
            T('id', 'id', 'int'),
            T('userId', 'user_id', 'int'),
            T('userName', 'user_name'),
            T('imageUrl', 'image_url'),
            T('caption', 'caption'),
            T('likes', 'likes', 'jsonb'),
            T('comments', 'comments', 'jsonb'),
            T('timestamp', 'created_at', 'timestamp'),
        ],
        extra: false,
    },
    'activity_log': {
        table: 'activity_log',
        columns: [
            T('id', 'id', 'int'),
            T('type', 'type'),
            T('message', 'message'),
            T('userId', 'user_id', 'int'),
            T('userName', 'user_name'),
            T('timestamp', 'created_at', 'timestamp'),
        ],
        extra: true,
    },
    'sankalpas': {
        table: 'sankalpas',
        columns: [
            T('id', 'id', 'int'),
            T('sankalpaId', 'sankalpa_uid'),
            T('userId', 'user_id', 'int'),
            T('userEmail', 'user_email'),
            T('sevaId', 'seva_id', 'int'),
            T('devoteeName', 'devotee_name'),
            T('gotra', 'gotra'),
            T('rashi', 'rashi'),
            T('nakshatra', 'nakshatra'),
            T('address', 'address'),
            T('pincode', 'pincode'),
            T('phone', 'phone'),
            T('date', 'seva_date', 'date'),
            T('panditId', 'pandit_id', 'int'),
            T('status', 'status'),
            T('proofVideoUrl', 'proof_video_url'),
            T('trackingId', 'tracking_id'),
            T('panditNotes', 'pandit_notes'),
            T('timestamp', 'created_at', 'timestamp'),
        ],
        extra: true,
    },
    'yatra_quotes': {
        table: 'yatra_quotes',
        columns: [
            T('id', 'id', 'int'),
            T('userId', 'user_id', 'int'),
            T('yatraId', 'yatra_id', 'int'),
            T('groupSize', 'group_size', 'int'),
            T('preferredDate', 'preferred_date', 'date'),
            T('message', 'message'),
            T('timestamp', 'created_at', 'timestamp'),
        ],
        extra: true,
    },
    'user_preferences': {
        table: 'user_preferences',
        columns: [
            T('id', 'id', 'int'),
            T('userId', 'user_id', 'int'),
            T('preferences', 'preferences', 'jsonb'),
        ],
        extra: false,
    },
    'spiritual_growth': {
        table: 'spiritual_growth',
        columns: [
            T('id', 'id', 'int'),
            T('userId', 'user_id', 'int'),
            T('xp', 'xp', 'int'),
            T('level', 'level', 'int'),
            T('xpForNextLevel', 'xp_for_next_level', 'int'),
            T('xpForCurrentLevel', 'xp_for_current_level', 'int'),
            T('streak', 'streak', 'int'),
            T('dailyTasks', 'daily_tasks', 'jsonb'),
            T('lastUpdate', 'last_update', 'date'),
        ],
        extra: false,
    },
    'chat_rooms': {
        table: 'chat_rooms',
        columns: [
            T('id', 'id', 'int'),
            T('name', 'name'),
            T('description', 'description'),
            T('icon', 'icon'),
            T('membersCount', 'members_count', 'int'),
            T('lastActive', 'last_active'),
            T('category', 'category'),
            T('tags', 'tags', 'jsonb'),
            T('type', 'type'),
        ],
        extra: true,
    },
    'satsang_messages': {
        table: 'satsang_messages',
        columns: [
            T('id', 'id', 'int'),
            T('roomId', 'room_id', 'int'),
            T('userId', 'user_id', 'int'),
            T('userName', 'user_name'),
            T('userAvatar', 'user_avatar'),
            T('text', 'text'),
            T('timestamp', 'created_at', 'timestamp'),
        ],
        extra: false,
    },
    'chat_history': {
        table: 'chat_history',
        columns: [
            T('id', 'id', 'int'),
            T('userId', 'user_id', 'int'),
            T('messages', 'messages', 'jsonb'),
            T('lastUpdated', 'last_updated', 'timestamp'),
        ],
        extra: false,
    },
    'bookmarks': {
        table: 'bookmarks',
        columns: [
            T('id', 'id', 'int'),
            T('userId', 'user_id', 'int'),
            T('text', 'text'),
            T('context', 'context'),
            T('timestamp', 'created_at', 'timestamp'),
        ],
        extra: false,
    },
    'ai_activity_log': {
        table: 'ai_activity_log',
        columns: [
            T('id', 'id', 'int'),
            T('type', 'type'),
            T('endpoint', 'endpoint'),
            T('model', 'model'),
            T('requester', 'requester'),
            T('success', 'success', 'bool'),
            T('durationMs', 'duration_ms', 'int'),
            T('inputSize', 'input_size', 'int'),
            T('outputSize', 'output_size', 'int'),
            T('timestamp', 'created_at', 'timestamp'),
        ],
        extra: true,
    },
};

/**
 * Normalise a collection name (legacy callers pass `users.json`,
 * new code may pass plain `users`).
 */
export const normaliseCollection = (name) => {
    if (!name) return name;
    return String(name).replace(/\.json$/i, '');
};

export const getCollectionMeta = (name) => {
    const key = normaliseCollection(name);
    return COLLECTION_MAP[key] || null;
};

/**
 * Convert a JS record (camelCase) into { columns: {sql_col: value}, extra: jsonb }
 * using the provided meta. Unknown keys land in `extra` if extras are enabled.
 * `id` is excluded from the columns map unless explicitly provided.
 */
export const recordToRow = (meta, record, { includeId = false } = {}) => {
    const columns = {};
    const extra = {};
    const knownJs = new Set(meta.columns.map(c => c.js));

    for (const col of meta.columns) {
        if (col.js === 'id' && !includeId) continue;
        if (Object.prototype.hasOwnProperty.call(record, col.js)) {
            columns[col.sql] = record[col.js];
        }
    }

    if (meta.extra) {
        for (const [k, v] of Object.entries(record)) {
            if (!knownJs.has(k) && k !== 'id') {
                extra[k] = v;
            }
        }
    }

    return { columns, extra: meta.extra ? extra : null };
};

/**
 * Convert a DB row (snake_case) back into a JS record (camelCase) and merge `extra`.
 */
export const rowToRecord = (meta, row) => {
    if (!row) return null;
    const record = {};
    for (const col of meta.columns) {
        if (Object.prototype.hasOwnProperty.call(row, col.sql)) {
            let val = row[col.sql];
            if (col.type === 'timestamp' && val instanceof Date) {
                val = val.toISOString();
            } else if (col.type === 'date' && val instanceof Date) {
                val = val.toISOString().split('T')[0];
            } else if (col.type === 'numeric' && val !== null && val !== undefined) {
                val = Number(val);
            }
            record[col.js] = val;
        }
    }
    if (meta.extra && row.extra && typeof row.extra === 'object') {
        for (const [k, v] of Object.entries(row.extra)) {
            if (!(k in record)) record[k] = v;
        }
    }
    return record;
};
