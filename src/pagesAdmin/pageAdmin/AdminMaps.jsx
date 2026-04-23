// src/pagesAdmin/pageAdmin/Maps.jsx
import React, { useState } from 'react';

// ─────────────────────────────────────────────
// ROOM DATA
// Ground Floor: 50 rooms arranged around a Covered Court
// 2nd Floor: 30 rooms  |  3rd Floor: 30 rooms
// ─────────────────────────────────────────────

const makeRoom = (id, name, status, capacity, floor) => ({
  id, name, status, capacity, floor, events: [],
});

const groundFloorRooms = [
  // North Wing — 12 rooms (top row)
  makeRoom(101, "Lecture 101",  "available",   45, 1),
  makeRoom(102, "Lecture 102",  "occupied",    40, 1),
  makeRoom(103, "Lecture 103",  "available",   50, 1),
  makeRoom(104, "Lecture 104",  "booked",      45, 1),
  makeRoom(105, "Lecture 105",  "available",   48, 1),
  makeRoom(106, "Lecture 106",  "maintenance", 42, 1),
  makeRoom(107, "Lecture 107",  "available",   45, 1),
  makeRoom(108, "Lecture 108",  "occupied",    40, 1),
  makeRoom(109, "Lecture 109",  "available",   50, 1),
  makeRoom(110, "Lecture 110",  "available",   44, 1),
  makeRoom(111, "Lab 111",      "booked",      30, 1),
  makeRoom(112, "Lab 112",      "available",   30, 1),
  // West Wing — 7 rooms (left column)
  makeRoom(113, "Faculty Rm",   "available",   15, 1),
  makeRoom(114, "Office 114",   "occupied",    10, 1),
  makeRoom(115, "Storage",      "maintenance",  5, 1),
  makeRoom(116, "Clinic",       "available",   20, 1),
  makeRoom(117, "Guidance",     "available",   12, 1),
  makeRoom(118, "Records",      "occupied",     8, 1),
  makeRoom(119, "Printing",     "available",    6, 1),
  // East Wing — 7 rooms (right column)
  makeRoom(120, "IT Office",    "available",   15, 1),
  makeRoom(121, "Lab 121",      "occupied",    35, 1),
  makeRoom(122, "Lab 122",      "available",   35, 1),
  makeRoom(123, "Lab 123",      "booked",      35, 1),
  makeRoom(124, "Lab 124",      "available",   35, 1),
  makeRoom(125, "Server Rm",    "maintenance",  5, 1),
  makeRoom(126, "IT Support",   "available",   10, 1),
  // South Wing — 12 rooms (bottom row)
  makeRoom(127, "Canteen A",    "available",   80, 1),
  makeRoom(128, "Canteen B",    "occupied",    80, 1),
  makeRoom(129, "Bookstore",    "available",   30, 1),
  makeRoom(130, "Study Hall 1", "booked",      60, 1),
  makeRoom(131, "Study Hall 2", "available",   60, 1),
  makeRoom(132, "Seminar 132",  "available",   25, 1),
  makeRoom(133, "Seminar 133",  "occupied",    25, 1),
  makeRoom(134, "Seminar 134",  "available",   25, 1),
  makeRoom(135, "Comp Lab 1",   "booked",      40, 1),
  makeRoom(136, "Comp Lab 2",   "available",   40, 1),
  makeRoom(137, "AVR Room",     "maintenance", 100, 1),
  makeRoom(138, "Multi-Purp",   "available",  120, 1),
  // Inner Corner Rooms — 12 (3 per corner)
  makeRoom(139, "Conf Rm A",    "available",   20, 1),
  makeRoom(140, "Conf Rm B",    "booked",      20, 1),
  makeRoom(141, "Conf Rm C",    "available",   20, 1),
  makeRoom(142, "Conf Rm D",    "occupied",    20, 1),
  makeRoom(143, "Lounge A",     "available",   15, 1),
  makeRoom(144, "Lounge B",     "available",   15, 1),
  makeRoom(145, "Lobby A",      "available",   30, 1),
  makeRoom(146, "Lobby B",      "available",   30, 1),
  makeRoom(147, "Security",     "occupied",     5, 1),
  makeRoom(148, "Custodial",    "available",    5, 1),
  makeRoom(149, "Utility A",    "maintenance",  5, 1),
  makeRoom(150, "Utility B",    "available",    5, 1),
];

const secondFloorRooms = [
  makeRoom(201, "Lecture 201",  "available",   60, 2),
  makeRoom(202, "Lecture 202",  "booked",      55, 2),
  makeRoom(203, "Lecture 203",  "available",   55, 2),
  makeRoom(204, "Lecture 204",  "occupied",    50, 2),
  makeRoom(205, "Lecture 205",  "available",   50, 2),
  makeRoom(206, "Lecture 206",  "available",   48, 2),
  makeRoom(207, "Lecture 207",  "booked",      45, 2),
  makeRoom(208, "Lecture 208",  "available",   45, 2),
  makeRoom(209, "Lecture 209",  "occupied",    42, 2),
  makeRoom(210, "Lecture 210",  "available",   42, 2),
  makeRoom(211, "Seminar 211",  "available",   25, 2),
  makeRoom(212, "Seminar 212",  "booked",      25, 2),
  makeRoom(213, "Seminar 213",  "available",   25, 2),
  makeRoom(214, "Seminar 214",  "occupied",    25, 2),
  makeRoom(215, "Lab 215",      "maintenance", 40, 2),
  makeRoom(216, "Lab 216",      "available",   40, 2),
  makeRoom(217, "Lab 217",      "occupied",    40, 2),
  makeRoom(218, "Lab 218",      "available",   40, 2),
  makeRoom(219, "Study Rm 219", "available",   12, 2),
  makeRoom(220, "Study Rm 220", "booked",      12, 2),
  makeRoom(221, "IT Lab 221",   "available",   40, 2),
  makeRoom(222, "IT Lab 222",   "maintenance", 40, 2),
  makeRoom(223, "Faculty Rm",   "available",   15, 2),
  makeRoom(224, "Office 224",   "occupied",    10, 2),
  makeRoom(225, "Conf Rm 225",  "available",   20, 2),
  makeRoom(226, "Conf Rm 226",  "booked",      20, 2),
  makeRoom(227, "Lounge 227",   "available",   15, 2),
  makeRoom(228, "AVR 228",      "available",   80, 2),
  makeRoom(229, "Utility 229",  "maintenance",  5, 2),
  makeRoom(230, "Custodial",    "available",    5, 2),
];

const thirdFloorRooms = [
  makeRoom(301, "Auditorium A", "booked",      180, 3),
  makeRoom(302, "Auditorium B", "available",   120, 3),
  makeRoom(303, "Lecture 303",  "available",    60, 3),
  makeRoom(304, "Lecture 304",  "occupied",     55, 3),
  makeRoom(305, "Lecture 305",  "available",    55, 3),
  makeRoom(306, "Lecture 306",  "booked",       50, 3),
  makeRoom(307, "Lecture 307",  "available",    50, 3),
  makeRoom(308, "Lecture 308",  "available",    48, 3),
  makeRoom(309, "Lecture 309",  "occupied",     45, 3),
  makeRoom(310, "Lecture 310",  "available",    45, 3),
  makeRoom(311, "Seminar 311",  "maintenance",  25, 3),
  makeRoom(312, "Seminar 312",  "available",    25, 3),
  makeRoom(313, "Seminar 313",  "available",    25, 3),
  makeRoom(314, "Seminar 314",  "booked",       25, 3),
  makeRoom(315, "Lab 315",      "available",    40, 3),
  makeRoom(316, "Lab 316",      "occupied",     40, 3),
  makeRoom(317, "Lab 317",      "available",    40, 3),
  makeRoom(318, "Lab 318",      "maintenance",  40, 3),
  makeRoom(319, "Thesis Rm 1",  "available",    10, 3),
  makeRoom(320, "Thesis Rm 2",  "booked",       10, 3),
  makeRoom(321, "Board Rm",     "occupied",     22, 3),
  makeRoom(322, "Conf Rm 322",  "available",    20, 3),
  makeRoom(323, "Conf Rm 323",  "booked",       20, 3),
  makeRoom(324, "Study Rm 324", "available",    12, 3),
  makeRoom(325, "Study Rm 325", "available",    12, 3),
  makeRoom(326, "IT Lab 326",   "maintenance",  40, 3),
  makeRoom(327, "Faculty Rm",   "available",    15, 3),
  makeRoom(328, "Lounge 328",   "available",    15, 3),
  makeRoom(329, "Utility 329",  "maintenance",   5, 3),
  makeRoom(330, "Custodial",    "available",     5, 3),
];

const allRooms = [...groundFloorRooms, ...secondFloorRooms, ...thirdFloorRooms];

// ─────────────────────────────────────────────
// CONSTANTS & STYLES
// ─────────────────────────────────────────────

const FLOOR_LABELS = { 1: "Ground Floor", 2: "2nd Floor", 3: "3rd Floor" };

const STATUS_CARD = {
  available:   { bg: "bg-emerald-500", border: "border-emerald-400", textColor: "text-emerald-700" },
  occupied:    { bg: "bg-rose-500",    border: "border-rose-400",    textColor: "text-rose-700" },
  booked:      { bg: "bg-blue-500",    border: "border-blue-400",    textColor: "text-blue-700" },
  maintenance: { bg: "bg-amber-500",   border: "border-amber-400",   textColor: "text-amber-700" },
};

const STATUS_SUMMARY = {
  available:   { bg: "bg-emerald-50 dark:bg-emerald-900/20", text: "text-emerald-700 dark:text-emerald-300", border: "border-emerald-200 dark:border-emerald-800", num: "text-emerald-600 dark:text-emerald-400" },
  occupied:    { bg: "bg-rose-50 dark:bg-rose-900/20",       text: "text-rose-700 dark:text-rose-300",       border: "border-rose-200 dark:border-rose-800",       num: "text-rose-600 dark:text-rose-400" },
  booked:      { bg: "bg-blue-50 dark:bg-blue-900/20",       text: "text-blue-700 dark:text-blue-300",       border: "border-blue-200 dark:border-blue-800",       num: "text-blue-600 dark:text-blue-400" },
  maintenance: { bg: "bg-amber-50 dark:bg-amber-900/20",     text: "text-amber-700 dark:text-amber-300",     border: "border-amber-200 dark:border-amber-800",     num: "text-amber-600 dark:text-amber-400" },
};

const emptyEvent = { title: "", date: "", startTime: "", endTime: "", organizer: "", description: "" };

// ─────────────────────────────────────────────
// ROOM CELL
// ─────────────────────────────────────────────
function RoomCell({ room, onClick }) {
  const s = STATUS_CARD[room.status] || STATUS_CARD.available;
  // Shorten name for small cells
  const shortName = room.name
    .replace(/Lecture |Lab |Seminar |Study Rm |Conf Rm |Lounge |IT Lab |Thesis Rm |Study Hall |Comp Lab |Auditorium /g, '')
    .slice(0, 8);

  return (
    <button
      onClick={() => onClick(room)}
      title={`${room.name} | ${room.status} | Capacity: ${room.capacity}`}
      className={`relative rounded border-2 ${s.bg} ${s.border} text-white
        flex flex-col items-center justify-center cursor-pointer
        transition-all duration-150 hover:scale-110 hover:shadow-xl hover:z-20
        w-full text-center select-none`}
      style={{ aspectRatio: '1', minHeight: '44px', fontSize: '0.52rem' }}
    >
      <span className="font-bold leading-none" style={{ fontSize: '0.65rem' }}>{room.id}</span>
      <span className="leading-none mt-0.5 opacity-85 w-full px-0.5 truncate" style={{ fontSize: '0.48rem' }}>
        {shortName}
      </span>
      {room.events.length > 0 && (
        <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
      )}
    </button>
  );
}

// ─────────────────────────────────────────────
// GROUND FLOOR BLUEPRINT (50 rooms + Covered Court)
// ┌─────────────────────────────────────────┐
// │         North Wing (12 rooms)           │
// │  NW   ┌──────────────────┐   NE         │
// │ Wing  │   Covered Court   │   Wing       │
// │ (7)   │                  │   (7)        │
// │  SW   └──────────────────┘   SE         │
// │         South Wing (12 rooms)           │
// └─────────────────────────────────────────┘
//  Inner 4 corners: 3 rooms each = 12 rooms
// ─────────────────────────────────────────────
function GroundFloorMap({ rooms, onRoomClick }) {
  const north    = rooms.slice(0, 12);   // 12
  const west     = rooms.slice(12, 19);  // 7
  const east     = rooms.slice(19, 26);  // 7
  const south    = rooms.slice(26, 38);  // 12
  const nwCorner = rooms.slice(38, 41);  // 3
  const neCorner = rooms.slice(41, 44);  // 3
  const swCorner = rooms.slice(44, 47);  // 3
  const seCorner = rooms.slice(47, 50);  // 3

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[600px] space-y-1">

        {/* ── North Wing ── */}
        <div>
          <p className="text-center text-gray-400 dark:text-gray-500 text-xs tracking-widest uppercase mb-1 font-semibold">
            ▲ North Wing
          </p>
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}>
            {north.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
          </div>
        </div>

        {/* ── Middle Row: West | [NW + Court + NE] | East ── */}
        <div className="flex gap-1 items-stretch">

          {/* West Wing */}
          <div className="flex flex-col gap-1" style={{ width: '56px', flexShrink: 0 }}>
            <p className="text-gray-400 dark:text-gray-500 text-center font-semibold" style={{ fontSize: '0.5rem', writingMode: 'sideways-lr', textAlign: 'center', letterSpacing: '0.1em' }}>
              WEST WING
            </p>
            {west.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
          </div>

          {/* Inner Area */}
          <div className="flex-1 flex gap-1 items-stretch">

            {/* NW Corner Stack */}
            <div className="flex flex-col gap-1 justify-center" style={{ width: '56px', flexShrink: 0 }}>
              {nwCorner.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
            </div>

            {/* Covered Court */}
            <div className="flex-1 rounded-xl border-2 border-dashed border-sky-400 dark:border-sky-500
                            bg-gradient-to-br from-sky-50 to-blue-50 dark:from-sky-900/20 dark:to-blue-900/20
                            flex flex-col items-center justify-center p-3 my-1">
              <div className="text-4xl mb-1 select-none">🏟</div>
              <p className="font-black tracking-wider text-sky-700 dark:text-sky-300 text-center uppercase"
                 style={{ fontSize: '0.75rem', letterSpacing: '0.15em' }}>
                Covered Court
              </p>
              <p className="text-sky-500 dark:text-sky-400 text-center mt-0.5"
                 style={{ fontSize: '0.55rem' }}>
                Open Space · Ground Floor
              </p>
            </div>

            {/* NE Corner Stack */}
            <div className="flex flex-col gap-1 justify-center" style={{ width: '56px', flexShrink: 0 }}>
              {neCorner.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
            </div>

          </div>

          {/* East Wing */}
          <div className="flex flex-col gap-1" style={{ width: '56px', flexShrink: 0 }}>
            <p className="text-gray-400 dark:text-gray-500 text-center font-semibold" style={{ fontSize: '0.5rem', writingMode: 'sideways-lr', textAlign: 'center', letterSpacing: '0.1em' }}>
              EAST WING
            </p>
            {east.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
          </div>

        </div>

        {/* ── SW / SE corners (above south wing) ── */}
        <div className="flex gap-1">
          <div style={{ width: '56px', flexShrink: 0 }} /> {/* spacer for west column */}
          <div className="flex-1 flex gap-1">
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', width: '56px' }}>
              {swCorner.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
            </div>
            <div className="flex-1" /> {/* spacer */}
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', width: '56px' }}>
              {seCorner.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
            </div>
          </div>
          <div style={{ width: '56px', flexShrink: 0 }} /> {/* spacer for east column */}
        </div>

        {/* ── South Wing ── */}
        <div>
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}>
            {south.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
          </div>
          <p className="text-center text-gray-400 dark:text-gray-500 text-xs tracking-widest uppercase mt-1 font-semibold">
            ▼ South Wing
          </p>
        </div>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// UPPER FLOOR MAP (30 rooms)
// Double-loaded corridor: 10 rooms top, 10 bottom,
// stairwells + 5 wing rooms on each side
// ─────────────────────────────────────────────
function UpperFloorMap({ rooms, onRoomClick }) {
  const topRow    = rooms.slice(0, 10);   // 10
  const botRow    = rooms.slice(10, 20);  // 10
  const leftWing  = rooms.slice(20, 25);  // 5
  const rightWing = rooms.slice(25, 30);  // 5

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[520px] flex gap-2 items-stretch">

        {/* ── Left Wing + Stairwell ── */}
        <div className="flex flex-col gap-1 justify-center items-center" style={{ width: '60px', flexShrink: 0 }}>
          {/* Stairwell icon */}
          <div className="w-full rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600
                          bg-gray-100 dark:bg-gray-700/30 flex flex-col items-center justify-center py-2 mb-1">
            <span className="text-lg select-none">🪜</span>
            <span className="text-gray-400 dark:text-gray-500 text-center font-semibold"
                  style={{ fontSize: '0.45rem', letterSpacing: '0.05em' }}>STAIR A</span>
          </div>
          {leftWing.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
        </div>

        {/* ── Main Double-Loaded Corridor ── */}
        <div className="flex-1 flex flex-col gap-1">
          {/* Top row */}
          <div>
            <p className="text-center text-gray-400 dark:text-gray-500 font-semibold mb-0.5"
               style={{ fontSize: '0.5rem', letterSpacing: '0.1em' }}>▲ ROOM FACING NORTH</p>
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(10, minmax(0, 1fr))' }}>
              {topRow.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
            </div>
          </div>

          {/* Hallway */}
          <div className="rounded-lg bg-gray-100 dark:bg-gray-700/40 border border-dashed
                          border-gray-300 dark:border-gray-600 flex items-center justify-center py-2">
            <span className="text-gray-400 dark:text-gray-500 font-bold tracking-widest uppercase"
                  style={{ fontSize: '0.55rem', letterSpacing: '0.2em' }}>
              ◁ &nbsp; C O R R I D O R &nbsp; ▷
            </span>
          </div>

          {/* Bottom row */}
          <div>
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(10, minmax(0, 1fr))' }}>
              {botRow.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
            </div>
            <p className="text-center text-gray-400 dark:text-gray-500 font-semibold mt-0.5"
               style={{ fontSize: '0.5rem', letterSpacing: '0.1em' }}>▼ ROOM FACING SOUTH</p>
          </div>
        </div>

        {/* ── Right Wing + Stairwell ── */}
        <div className="flex flex-col gap-1 justify-center items-center" style={{ width: '60px', flexShrink: 0 }}>
          <div className="w-full rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600
                          bg-gray-100 dark:bg-gray-700/30 flex flex-col items-center justify-center py-2 mb-1">
            <span className="text-lg select-none">🪜</span>
            <span className="text-gray-400 dark:text-gray-500 text-center font-semibold"
                  style={{ fontSize: '0.45rem', letterSpacing: '0.05em' }}>STAIR B</span>
          </div>
          {rightWing.map(r => <RoomCell key={r.id} room={r} onClick={onRoomClick} />)}
        </div>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
function AdminMaps() {
  const [rooms, setRooms]                   = useState(allRooms);
  const [activeFloor, setActiveFloor]       = useState(1);
  const [selectedRoom, setSelectedRoom]     = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventForm, setEventForm]           = useState(emptyEvent);
  const [formError, setFormError]           = useState("");

  const floorRooms = rooms.filter(r => r.floor === activeFloor);

  const counts = {
    available:   rooms.filter(r => r.status === "available").length,
    occupied:    rooms.filter(r => r.status === "occupied").length,
    booked:      rooms.filter(r => r.status === "booked").length,
    maintenance: rooms.filter(r => r.status === "maintenance").length,
  };

  const summaryItems = [
    { key: "available",   label: "Available" },
    { key: "occupied",    label: "Occupied" },
    { key: "booked",      label: "Booked Today" },
    { key: "maintenance", label: "Maintenance" },
  ];

  const openRoom = (room) => {
    const fresh = rooms.find(r => r.id === room.id) || room;
    setSelectedRoom(fresh);
    setShowEventModal(false);
  };

  const openAddEvent = () => {
    setEventForm(emptyEvent);
    setFormError("");
    setShowEventModal(true);
  };

  const handleAddEvent = () => {
    if (!eventForm.title.trim() || !eventForm.date || !eventForm.startTime || !eventForm.endTime) {
      setFormError("Please fill in Title, Date, Start Time, and End Time.");
      return;
    }
    if (eventForm.startTime >= eventForm.endTime) {
      setFormError("End time must be after start time.");
      return;
    }
    const newEvent = { ...eventForm, id: Date.now() };
    setRooms(prev => prev.map(r =>
      r.id === selectedRoom.id ? { ...r, events: [...r.events, newEvent] } : r
    ));
    setSelectedRoom(prev => ({ ...prev, events: [...prev.events, newEvent] }));
    setShowEventModal(false);
    setEventForm(emptyEvent);
  };

  const handleDeleteEvent = (eventId) => {
    setRooms(prev => prev.map(r =>
      r.id === selectedRoom.id
        ? { ...r, events: r.events.filter(e => e.id !== eventId) }
        : r
    ));
    setSelectedRoom(prev => ({
      ...prev,
      events: prev.events.filter(e => e.id !== eventId),
    }));
  };

  const closeAll = () => { setSelectedRoom(null); setShowEventModal(false); };

  return (
    <div className="p-4 sm:p-6 lg:p-8 min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">

      {/* ── Header ── */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Campus Rooms Overview
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Architectural floor plan · Real-time room availability dashboard
        </p>
      </div>

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 mb-8">
        {summaryItems.map(({ key, label }) => {
          const s = STATUS_SUMMARY[key];
          return (
            <div key={key} className={`rounded-xl border ${s.bg} ${s.border} p-5 flex flex-col items-center shadow-sm`}>
              <div className={`text-4xl font-bold ${s.num}`}>{counts[key]}</div>
              <div className={`text-sm font-semibold mt-1 ${s.text}`}>{label}</div>
            </div>
          );
        })}
      </div>

      {/* ── Floor Plan Card ── */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-5">

        {/* Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Floor Plan</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {activeFloor === 1
                ? `${floorRooms.length} rooms · Covered Court at center`
                : `${floorRooms.length} rooms · Double-loaded corridor`}
            </p>
          </div>

          {/* Floor Tabs */}
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-700/60 rounded-xl p-1 self-start sm:self-auto">
            {[1, 2, 3].map(floor => (
              <button
                key={floor}
                onClick={() => setActiveFloor(floor)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  activeFloor === floor
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                {FLOOR_LABELS[floor]}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mb-4">
          {Object.entries(STATUS_CARD).map(([status, s]) => (
            <div key={status} className="flex items-center gap-1.5">
              <span className={`inline-block w-3 h-3 rounded-sm ${s.bg}`} />
              <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{status}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5">
            <span className="relative inline-block w-3 h-3 rounded-sm bg-emerald-400">
              <span className="absolute top-0 right-0 w-1 h-1 rounded-full bg-white" />
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">Has events</span>
          </div>
        </div>

        {/* Blueprint Area */}
        <div className="border border-gray-200 dark:border-gray-600 rounded-xl p-4
                        bg-[#f8fafc] dark:bg-gray-900/50"
             style={{ backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
          {activeFloor === 1
            ? <GroundFloorMap rooms={floorRooms} onRoomClick={openRoom} />
            : <UpperFloorMap  rooms={floorRooms} onRoomClick={openRoom} />
          }
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
          <span>Click any room to view details or assign an event</span>
          <span className="font-mono font-bold tracking-widest">N ↑</span>
        </div>
      </div>

      {/* ────────────────────────────────────
          ROOM DETAIL MODAL
      ──────────────────────────────────── */}
      {selectedRoom && !showEventModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={closeAll}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Colored top bar */}
            <div className={`h-2 w-full ${STATUS_CARD[selectedRoom.status]?.bg || 'bg-gray-400'}`} />

            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Room {selectedRoom.id}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {selectedRoom.name} · {FLOOR_LABELS[selectedRoom.floor]}
                  </p>
                </div>
                <button
                  onClick={closeAll}
                  className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-3xl leading-none p-1"
                >×</button>
              </div>

              {/* Room Details */}
              <div className="bg-gray-50 dark:bg-gray-700/40 rounded-xl p-4 space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Status</span>
                  <span className={`font-bold capitalize ${STATUS_CARD[selectedRoom.status]?.textColor || ''}`}>
                    {selectedRoom.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Capacity</span>
                  <span className="text-gray-700 dark:text-gray-200">{selectedRoom.capacity} seats</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Floor</span>
                  <span className="text-gray-700 dark:text-gray-200">{FLOOR_LABELS[selectedRoom.floor]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Last Updated</span>
                  <span className="text-gray-700 dark:text-gray-200">March 23, 2026</span>
                </div>
              </div>

              {/* Events Section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                    Assigned Events
                    {selectedRoom.events.length > 0 && (
                      <span className="ml-2 text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                        {selectedRoom.events.length}
                      </span>
                    )}
                  </h3>
                  <button
                    onClick={openAddEvent}
                    className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-lg transition"
                  >
                    + Add Event
                  </button>
                </div>

                {selectedRoom.events.length === 0 ? (
                  <p className="text-xs text-gray-400 dark:text-gray-500 italic py-2">
                    No events assigned yet.
                  </p>
                ) : (
                  <ul className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {selectedRoom.events.map(ev => (
                      <li
                        key={ev.id}
                        className="bg-gray-50 dark:bg-gray-700/50 rounded-lg px-3 py-2.5 flex justify-between items-start gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-gray-100 text-xs truncate">{ev.title}</p>
                          <p className="text-gray-500 dark:text-gray-400 text-xs">{ev.date} · {ev.startTime}–{ev.endTime}</p>
                          {ev.organizer && <p className="text-gray-400 dark:text-gray-500 text-xs">By: {ev.organizer}</p>}
                        </div>
                        <button
                          onClick={() => handleDeleteEvent(ev.id)}
                          className="text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 text-xl leading-none flex-shrink-0"
                          title="Remove event"
                        >×</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  onClick={closeAll}
                  className="px-5 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg transition text-sm font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────
          ADD EVENT MODAL
      ──────────────────────────────────── */}
      {selectedRoom && showEventModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowEventModal(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="h-2 w-full bg-indigo-500" />
            <div className="p-6">
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Assign Event</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    Room {selectedRoom.id} — {selectedRoom.name}
                  </p>
                </div>
                <button
                  onClick={() => setShowEventModal(false)}
                  className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-3xl leading-none p-1"
                >×</button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Event Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={eventForm.title}
                    onChange={e => setEventForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Midterm Exam, Department Meeting"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={eventForm.date}
                    onChange={e => setEventForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Start Time <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="time"
                      value={eventForm.startTime}
                      onChange={e => setEventForm(f => ({ ...f, startTime: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      End Time <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="time"
                      value={eventForm.endTime}
                      onChange={e => setEventForm(f => ({ ...f, endTime: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Organizer / Instructor
                  </label>
                  <input
                    type="text"
                    value={eventForm.organizer}
                    onChange={e => setEventForm(f => ({ ...f, organizer: e.target.value }))}
                    placeholder="e.g. Prof. Santos"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    value={eventForm.description}
                    onChange={e => setEventForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Optional notes..."
                    rows={2}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>

                {formError && (
                  <p className="text-rose-500 text-sm">{formError}</p>
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowEventModal(false)}
                  className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg transition font-medium text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddEvent}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-lg transition font-medium text-sm"
                >
                  Assign Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 text-center text-xs text-gray-400 dark:text-gray-500">
        Click any room to view details or assign an event · Colors indicate current status
      </div>

    </div>
  );
}

export default AdminMaps;