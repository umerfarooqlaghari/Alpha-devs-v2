// Copy for the Alpha Surveillance page. Product facts come from the client brochure, the Dawlance pilot
// post and the captions of the product films; keep it to what those say.

export const PRODUCT_URL = 'https://surveillance.alpha-devs.cloud';

export type RuleId = 'zone' | 'geofence' | 'ppe' | 'attendance' | 'fire' | 'ergonomics' | 'station' | 'night';

/** Title and resting text of each step under the camera view. */
export type Trail = [title: string, idle: string][];

export interface Rule {
    id: RuleId;
    label: string;
    hint: string;
    action: string;
    /** Who hears about it. */
    told: string;
    trail: Trail;
}

const ALERT_TRAIL: Trail = [
    ['Detect', 'Watching for a broken rule'],
    ['Alert', 'Goes to the area supervisor'],
    ['Prove', 'The frame is saved here'],
];
const SUPERVISOR = 'Area supervisor told';

export const RULES: Rule[] = [
    { id: 'zone', label: 'No-go zone', hint: 'Drag the four corners. Anyone whose feet cross the line is flagged.', action: 'Reset the zone', told: SUPERVISOR, trail: ALERT_TRAIL },
    { id: 'geofence', label: 'Geofence', hint: 'The other way round: this person belongs inside the line and is flagged when they leave. Drag the corners.', action: 'Reset the area', told: SUPERVISOR, trail: ALERT_TRAIL },
    { id: 'ppe', label: 'PPE', hint: 'Helmet, vest, gloves and mask. Tap a worker to change what they are missing.', action: 'Everyone in PPE', told: SUPERVISOR, trail: ALERT_TRAIL },
    {
        id: 'attendance',
        label: 'Attendance',
        hint: 'The line is the entrance. Walking across it clocks people in and out, with no cards.',
        action: 'Send in the next person',
        told: 'Found on the staff list',
        trail: [
            ['Detect', 'Watching the entrance'],
            ['Match', 'Checked against the staff list'],
            ['Log', 'The time is saved here'],
        ],
    },
    { id: 'fire', label: 'Fire and smoke', hint: 'Watch the bin. Smoke is flagged first, then the flames.', action: 'Put it out', told: SUPERVISOR, trail: ALERT_TRAIL },
    { id: 'ergonomics', label: 'Ergonomics', hint: 'The angle of the back is measured on every lift. A deep bend is flagged.', action: 'Lift with the knees', told: SUPERVISOR, trail: ALERT_TRAIL },
    { id: 'station', label: 'Empty station', hint: 'The station needs someone at it. Send them on a break with no cover.', action: 'Send on a break', told: SUPERVISOR, trail: ALERT_TRAIL },
    {
        id: 'night',
        label: 'After hours',
        hint: 'The plant is closed, so nobody should be here. Open it and the same person is fine.',
        action: 'Open the plant',
        told: 'Security told',
        trail: [ALERT_TRAIL[0], ['Alert', 'Goes to security'], ALERT_TRAIL[2]],
    },
];

/** Line drawings for the path from camera to proof, in the order the signal travels. */
export const PATH_STEPS = [
    {
        title: 'Your cameras',
        text: 'The IP cameras you already have, on the network they already use.',
        svg: '<path d="M8 20v60M8 50h22"/><path d="m30 38 62-14 8 30-62 14z"/><path class="a" d="m100 34 14-4 4 16-14 4"/><path d="M44 66v10h18"/><path class="a dash" d="M118 44l20 6"/>',
    },
    {
        title: 'One box on site',
        text: 'A small computer in your plant reads the video there, so the footage stays on site.',
        svg: '<path d="m18 40 52-22 52 22-52 22z"/><path d="M18 40v24l52 22 52-22V40M70 62v24"/><path class="a" d="m46 40 24-10 24 10-24 10z"/><path d="M30 57v8M40 61v8M50 65v8"/><circle class="fa pulse" cx="108" cy="58" r="3.5"/>',
    },
    {
        title: 'Your rules',
        text: 'Set per camera, per zone and per shift. A new one can be asked for in plain words.',
        svg: '<path d="M34 10h56l18 18v62H34z"/><path d="M90 10v18h18"/><path d="M62 42h34M62 57h34M62 72h22"/><path class="a" d="m44 41 4 4 7-8M44 56l4 4 7-8"/><path class="a dash" d="M44 69h9v9h-9z"/>',
    },
    {
        title: 'The right person',
        text: 'The supervisor who owns that area hears about it, on screen and by email.',
        svg: '<rect x="48" y="8" width="44" height="84" rx="8"/><path d="M64 15h12"/><rect class="a" x="54" y="28" width="32" height="20" rx="4"/><path class="a" d="m54 31 16 10 16-10"/><path d="M56 60h28M56 68h20"/><path class="a wv1" d="M100 26a18 18 0 0 1 0 24"/><path class="a wv2" d="M108 18a30 30 0 0 1 0 40"/>',
    },
    {
        title: 'The proof',
        text: 'Picture, time, camera and rule, saved for the audit. Only this frame goes to the cloud.',
        svg: '<path d="M24 14h76v56H24z"/><path d="M34 24h76v56"/><path d="M44 34h0"/><circle cx="62" cy="34" r="7"/><path d="M48 60c0-10 6-15 14-15s14 5 14 15"/><path class="a" d="M42 22h40v42H42z"/><path d="M24 82h40"/>',
    },
];

export const ROOMS = [
    { id: 'receiving', name: 'Receiving', rules: ['Forklifts near people', 'Dock access'], svg: '<path d="M10 14h46v26H10zM10 52h46v26H10z"/><path d="M56 18h8v18h-8M56 56h8v18h-8"/><path class="a" d="M106 40h30v26h-30zM106 46H88M106 60H88M116 46h12v14h-12z"/><path d="M160 14h28v22h-28zM160 46h28v22h-28zM160 14l28 22M160 46l28 22"/>' },
    { id: 'raw', name: 'Raw stores', rules: ['No-go zones', 'Fire and smoke', 'Movement after hours'], svg: '<path d="M20 12h160v18h-160zM40 12v18M60 12v18M80 12v18M100 12v18M120 12v18M140 12v18M160 12v18"/><path d="M20 44h160v18h-160zM40 44v18M60 44v18M80 44v18M100 44v18M120 44v18M140 44v18M160 44v18"/><path d="M20 76h160v18h-160zM40 76v18M60 76v18M80 76v18M100 76v18M120 76v18M140 76v18M160 76v18"/>' },
    { id: 'processing', name: 'Processing', rules: ['Hygiene gear', 'Hand-washing before entry', 'Machine guarding and lockout'], svg: '<circle cx="34" cy="34" r="20"/><circle cx="34" cy="34" r="9"/><circle cx="84" cy="34" r="20"/><circle cx="84" cy="34" r="9"/><path d="M34 54v24h108M84 54v24M142 60h40v36h-40z"/><path class="a dash" d="M134 52h56v52h-56z"/><path d="M120 14h60M120 14v12M140 14v12M160 14v12M180 14v12"/>' },
    { id: 'packing', name: 'Packing', rules: ['PPE on every shift', 'Lifting posture', 'Stations left without cover'], svg: '<path d="M10 30h180v18H10zM10 72h180v18H10z"/><path d="M24 33h12v12H24zM58 33h12v12H58zM92 33h12v12H92zM126 33h12v12h-12zM160 33h12v12h-12zM40 75h12v12H40zM74 75h12v12H74zM108 75h12v12h-12zM142 75h12v12h-12z"/><circle class="a" cx="48" cy="18" r="6"/><circle class="a" cx="114" cy="18" r="6"/><circle class="a" cx="64" cy="60" r="6"/><circle class="a" cx="132" cy="60" r="6"/>' },
    { id: 'cold', name: 'Cold storage', rules: ['Temperature drifting', 'Doors left open'], svg: '<path d="M20 14h160v66H20zM28 22h144v50H28z"/><path class="a" d="M100 30v34M85 38l30 18M115 38 85 56"/>' },
    { id: 'dispatch', name: 'Dispatch', rules: ['Gate security', 'Forklifts near people', 'Headcount'], svg: '<path d="M14 20h92v34H14zM106 26h22v22h-22z"/><path class="a dash" d="M150 10v66"/><path d="M160 20h26v14h-26zM160 46h26v14h-26z"/>' },
];

export const FILMS = [
    { file: 'ppe-in-seconds', time: '0:36', title: 'PPE caught in seconds', text: 'A hairnet goes missing on the line. The box turns red, the supervisor is told and the frame is kept.' },
    { file: 'geofencing', time: '0:45', title: 'Draw a zone, set who is allowed', text: 'Entry without clearance, or staying too long, becomes an alert on a camera you already have.' },
    { file: 'reliever', time: '0:34', title: 'Cover for every break', text: 'Someone steps away and a timer starts. If nobody takes over, the station is flagged.' },
    { file: 'custom-sops', time: '0:40', title: 'Your own rulebook', text: 'Ask for a check in plain language, pick the cameras, and it goes live once it has been reviewed.' },
    { file: 'live-alerts', time: '0:41', title: 'From recording to live alerts', text: 'Most footage is only pulled after something has gone wrong. This is the other way round.' },
    { file: 'ergonomics', time: '0:46', title: 'Posture and lifting', text: 'Deep bends, twists and floor-level lifts, flagged by station and shift.' },
];

/** Organisations with a proof of concept, installed or agreed. `status` is shown only once it is confirmed. Without a logo file the name is set in type. Say no more about one than has been confirmed as public. */
export const PILOTS: { id: string; name: string; full: string; status?: string; logo?: { file: string; width: number; height: number } }[] = [
    { id: 'dawlance', name: 'Dawlance', full: 'Home appliances', status: 'Running now', logo: { file: 'dawlance.png', width: 640, height: 126 } },
    { id: 'ebm', name: 'EBM', full: 'English Biscuit Manufacturers', status: 'Running now', logo: { file: 'ebm.svg', width: 256, height: 100 } },
    { id: 'tapal', name: 'Tapal', full: 'Tapal Tea', status: 'Installing soon', logo: { file: 'tapal.png', width: 300, height: 68 } },
    { id: 'saylani', name: 'Saylani', full: 'Saylani Welfare International Trust', status: 'Installing soon', logo: { file: 'saylani.png', width: 647, height: 163 } },
];

export const PILOT_JOBS = [
    { name: 'Geo-fencing', text: 'A zone drawn on the camera view, and an alert when someone steps in.', svg: '<path class="a dash" d="M14 40 40 22l34 8-8 30-42 4z"/><circle class="fa" cx="46" cy="42" r="5"/>' },
    { name: 'Attendance', text: 'People walk through the entrance and the log fills itself in.', svg: '<path d="M20 74V12h32v62M12 74h62"/><circle class="a" cx="62" cy="34" r="7"/><path class="a" d="M62 41v18M62 59l-7 15M62 59l7 15"/>' },
    { name: 'Intruder detection', text: 'An empty floor at night, a person appears, and someone is told.', svg: '<path d="M52 14a28 28 0 1 0 20 44A24 24 0 0 1 52 14z"/><path class="a" d="M66 22v14M66 42v1"/>' },
    { name: 'Analytics', text: 'Where people spend their time on the floor.', svg: '<path d="M12 12v62h64"/><path class="a" d="m20 60 14-16 12 8 26-32"/>' },
    { name: 'Fire drills', text: 'Headcount at the assembly point against who is still inside.', svg: '<path d="M44 10c4 14 20 18 20 38a20 20 0 0 1-40 0c0-8 4-12 8-18 2 6 6 8 8 8 2-10 0-18 4-28z"/><path class="a" d="m35 52 7 7 12-13"/>' },
];

export const PILOT_STEPS = [
    { title: 'Walk the floor', text: 'We look at your cameras together and choose the rules that matter most.' },
    { title: 'Two weeks, one line', text: 'The box goes in and those rules run on one line, on your own cameras.' },
    { title: 'The scorecard', text: 'You see what it caught, what it got wrong and how fast people responded.' },
    { title: 'The whole plant', text: 'If the numbers hold up, the rest of the site follows in about four weeks.' },
];

export const SCORECARD = [
    'How many alerts were right',
    'Violations per line, per week',
    'Alerts per camera, per day',
    'Time from alert to response',
    'Whether people still respond in week two',
];

export const NEEDS = ['Access to your IP cameras', 'Power and a network port', 'One person who owns it'];
