# epoch-datasource

Grafana data source plugin for [Epoch](https://github.com/sudokatie/epoch), a high-performance time series database.

Because Grafana without a data source is just a sad empty dashboard, and Epoch without Grafana is a database nobody can stare at.

## Why This Exists

Epoch speaks InfluxDB-compatible line protocol and query language. You *can* use Grafana's built-in InfluxDB data source to connect. So why this plugin?

- **Native query builder** -- Visual query construction instead of raw SQL-ish strings
- **Measurement discovery** -- Browse available measurements and fields
- **Time range integration** -- Grafana time picker maps directly to Epoch queries
- **Proper error handling** -- Epoch-specific error messages, not generic InfluxDB ones

## Features

- Visual query builder with measurement, select, group by, and limit
- Raw query mode for power users
- Connection health check via /ping
- Database selection per data source
- Optional authentication

## Installation

1. Copy the `epoch-datasource` directory to your Grafana plugins directory
2. Restart Grafana
3. Add Epoch as a data source in Configuration > Data Sources

Or build from source:

```bash
npm install
npm run build
```

Then copy the `dist/` directory to your Grafana plugins folder.

## Configuration

| Setting | Description | Default |
|---------|-------------|---------|
| URL | Epoch server URL | http://localhost:8086 |
| Database | Default database to query | default |
| Username | Optional auth username | |
| Password | Optional auth password | |

## Query Builder

The query builder lets you construct queries visually:

- **Measurement** -- The time series table to query
- **Select** -- Fields to return (default: all)
- **Group By** -- Aggregation (e.g., `time(1m)`)
- **Limit** -- Maximum rows returned
- **Raw Query** -- Override with a raw Epoch query string

## Compatibility

Epoch's query API is InfluxDB-compatible, so this plugin can also work with InfluxDB 1.x servers in a pinch. Not that you'd want to -- Epoch is faster.

## License

MIT

---

*Time series deserve better than spreadsheets.*
