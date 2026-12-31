const { cloud } = require('./cloud');
const { createTableAccess } = require('./workbuddy-data-access');

// 两张表均为公开只读：客户端只有 SELECT 能力，无登录门槛。
const treasures = createTableAccess(cloud, {
    table: 'heritage_treasures',
    columns: ['id', 'craft', 'name', 'tag', 'era', 'place', 'note', 'description', 'grad', 'motif', 'sort_order'],
    orderBy: { column: 'sort_order', ascending: true },
});

const districts = createTableAccess(cloud, {
    table: 'heritage_districts',
    columns: ['id', 'district_key', 'name', 'seal', 'description', 'items', 'sort_order'],
    orderBy: { column: 'sort_order', ascending: true },
});

module.exports = { treasures, districts };
