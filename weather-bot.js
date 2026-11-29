import fetch from 'node-fetch';
import { readFileSync } from 'fs';

const CONFIG_PATH = './config/weather-config.json';
const DISCORD_TOKEN = process.env.DISCORD_BOT_TOKEN;

if (!DISCORD_TOKEN) {
  console.error('DISCORD_BOT_TOKEN not set');
  process.exit(1);
}

function loadConfig() {
  try {
    const raw = readFileSync(CONFIG_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to read config:', e);
    return { setup: { channels: [], cities: [] } };
  }
}

async function sendMessage(channelId, embed) {
  const url = `https://discord.com/api/v10/channels/${channelId}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bot ${DISCORD_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ embeds: [embed] })
  });
  if (!res.ok) {
    const txt = await res.text();
    console.error('Discord API error:', res.status, txt);
  }
}

async function fetchWeather(city) {
  // Placeholder: replace with actual API, e.g., OpenWeatherMap.
  // For demo, return dummy data.
  return {
    name: city,
    description: 'Sunny',
    temperature: 25,
    humidity: 60
  };
}

function buildEmbed(weather) {
  return {
    title: `Thời tiết cho ${weather.name}`,
    description: weather.description,
    fields: [
      { name: 'Nhiệt độ', value: `${weather.temperature}°C`, inline: true },
      { name: 'Độ ẩm', value: `${weather.humidity}%`, inline: true }
    ],
    color: 0x00aaff,
    timestamp: new Date().toISOString()
  };
}

async function main() {
  const cfg = loadConfig();
  const { channels, cities } = cfg.setup;
  if (!channels.length || !cities.length) {
    console.log('No channels or cities configured. Skipping.');
    return;
  }
  for (const city of cities) {
    const weather = await fetchWeather(city);
    const embed = buildEmbed(weather);
    for (const ch of channels) {
      await sendMessage(ch, embed);
    }
  }
}

main().catch(err => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
