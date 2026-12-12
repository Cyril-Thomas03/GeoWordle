// Colours shared by the guess tiles and the map overlays.
export const TIER_COLORS = {
    found: '#34d399',
    scorching: '#fb7185',
    hot: '#fb923c',
    warm: '#facc15',
    cold: '#38bdf8',
    freezing: '#a5b4fc',
    hidden: '#94a3b8', // hard mode: no distance info
};

export const tierColor = (guess, hardMode) =>
    hardMode && guess.tier.id !== 'found' ? TIER_COLORS.hidden : TIER_COLORS[guess.tier.id];

// Dark, label-light map style for the guess map.
export const DARK_MAP_STYLE = [
    { elementType: 'geometry', stylers: [{ color: '#111a2e' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#8391ad' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1220' }] },
    { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#33415f' }] },
    { featureType: 'administrative.country', elementType: 'geometry.stroke', stylers: [{ color: '#4b5b80' }] },
    { featureType: 'administrative.country', elementType: 'labels.text.fill', stylers: [{ color: '#b7c2db' }] },
    { featureType: 'administrative.province', elementType: 'geometry.stroke', stylers: [{ color: '#26324d' }] },
    { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
    { featureType: 'administrative.neighborhood', stylers: [{ visibility: 'off' }] },
    { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#13203a' }] },
    { featureType: 'poi', stylers: [{ visibility: 'off' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1c2843' }] },
    { featureType: 'road', elementType: 'labels', stylers: [{ visibility: 'off' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#25345a' }] },
    { featureType: 'transit', stylers: [{ visibility: 'off' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#070b14' }] },
    { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3b4a6b' }] },
];
