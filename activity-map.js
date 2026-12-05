(() => {
  const mapElement = document.getElementById('activity-world-map');
  const listElement = document.getElementById('activity-location-list');
  const statusElement = document.getElementById('activity-map-status');
  const summaryElement = document.getElementById('activity-map-summary');

  if (!mapElement || !listElement) return;

  const baseCity = 'Zhuhai';

  const activityRecords = [
    { id: 'activity-dubai-apr-2025', city: 'Dubai', region: 'UAE', date: 'April 2025', coordinates: [25.2048, 55.2708] },
    { id: 'activity-zhuhai-jun-2025', city: 'Zhuhai', region: 'China', date: 'June 2025', coordinates: [22.271, 113.5767] },
    { id: 'activity-hong-kong-jul-2025', city: 'HongKong', label: 'Hong Kong', region: 'China', date: 'July 2025', coordinates: [22.3193, 114.1694] },
    { id: 'activity-shenzhen-jul-2025', city: 'Shenzhen', region: 'China', date: 'July 2025', coordinates: [22.5431, 114.0579] },
    { id: 'activity-guangzhou-jul-2025', city: 'Guangzhou', region: 'China', date: 'July 2025', coordinates: [23.1291, 113.2644] },
    { id: 'activity-hangzhou-jul-2025', city: 'Hangzhou', region: 'China', date: 'July 2025', coordinates: [30.2741, 120.1551] },
    { id: 'activity-brisbane-aug-2025', city: 'Brisbane', region: 'Australia', date: 'August 2025', coordinates: [-27.4698, 153.0251] },
    { id: 'activity-zhuhai-aug-2025', city: 'Zhuhai', region: 'China', date: 'August 2025', coordinates: [22.271, 113.5767] },
    { id: 'activity-beijing-sep-2025', city: 'Beijing', region: 'China', date: 'September 2025', coordinates: [39.9042, 116.4074] },
    { id: 'activity-minneapolis-nov-2025', city: 'Minneapolis', region: 'USA', date: 'November 2025', coordinates: [44.9778, -93.265] },
    { id: 'activity-zhengzhou-apr-2026', city: 'Zhengzhou', region: 'China', date: 'April 2026', coordinates: [34.7466, 113.6254] },
    { id: 'activity-wuzhen-may-2026', city: 'Wuzhen', region: 'China', date: 'May 9–10, 2026', dateZh: '2026 年 5 月 9–10 日', coordinates: [30.7568, 120.4798] },
    { id: 'activity-ningde-jun-2026', city: 'Ningde', region: 'China', date: 'June 7–13, 2026', dateZh: '2026 年 6 月 7–13 日', coordinates: [26.6657, 119.5477] },
    { id: 'activity-shenzhen-oct-2026', city: 'Shenzhen', region: 'China', date: 'October 30–November 1, 2026', dateZh: '2026 年 10 月 30 日至 11 月 1 日', coordinates: [22.5431, 114.0579] },
    { id: 'activity-wuhan-nov-2026', city: 'Wuhan', region: 'China', date: 'November 6–8, 2026', dateZh: '2026 年 11 月 6–8 日', coordinates: [30.5928, 114.3055] },
    { id: 'activity-beijing-nov-2026', city: 'Beijing', region: 'China', date: 'November 13–15, 2026', dateZh: '2026 年 11 月 13–15 日', coordinates: [39.9042, 116.4074] },
    { id: 'activity-shanghai-nov-2026', city: 'Shanghai', region: 'China', date: 'November 20–22, 2026', dateZh: '2026 年 11 月 20–22 日', coordinates: [31.2304, 121.4737] }
  ];

  const cityNames = {
    Dubai: '迪拜', Zhuhai: '珠海', 'Hong Kong': '香港', Shenzhen: '深圳',
    Guangzhou: '广州', Hangzhou: '杭州', Brisbane: '布里斯班', Beijing: '北京',
    Minneapolis: '明尼阿波利斯', Zhengzhou: '郑州', Wuhan: '武汉', Shanghai: '上海', Ningde: '宁德', Wuzhen: '乌镇'
  };
  const regionNames = { China: '中国', UAE: '阿联酋', Australia: '澳大利亚', USA: '美国' };
  const months = { April: 4, June: 6, July: 7, August: 8, September: 9, November: 11 };
  const chineseDate = (date) => {
    const [month, year] = date.split(' ');
    return months[month] ? year + ' 年 ' + months[month] + ' 月' : date;
  };
  const pick = (en, zh) => window.siteLanguage?.pick(en, zh) ?? en;
  const write = (element, en, zh) => {
    if (window.siteLanguage) window.siteLanguage.setText(element, en, zh);
    else if (element) element.textContent = en;
  };

  const groupedLocations = Array.from(
    activityRecords.reduce((groups, record) => {
      const key = record.city;
      if (!groups.has(key)) {
        groups.set(key, {
          city: record.label || record.city,
          region: record.region,
          coordinates: record.coordinates,
          records: []
        });
      }
      groups.get(key).records.push(record);
      return groups;
    }, new Map()).values()
  );

  groupedLocations.sort((first, second) => {
    if (first.city === baseCity) return -1;
    if (second.city === baseCity) return 1;
    return 0;
  });

  if (summaryElement) {
    write(summaryElement, `${groupedLocations.length} locations · ${activityRecords.length} activities`,
      `${groupedLocations.length} 个地点 · ${activityRecords.length} 场活动`);
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const markerByCity = new Map();
  let map = null;

  const setActiveLocation = (city) => {
    document.querySelectorAll('.activity-location-button').forEach((button) => {
      const isActive = button.dataset.city === city;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
  };

  const focusAlbum = (recordId) => {
    const album = document.getElementById(recordId);
    if (!album) return;

    document.querySelectorAll('.album.is-map-highlighted').forEach((item) => {
      item.classList.remove('is-map-highlighted');
    });
    album.classList.add('is-map-highlighted');
    album.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => album.classList.remove('is-map-highlighted'), 2200);
  };

  const createLocationButton = (location) => {
    const button = document.createElement('button');
    button.className = 'activity-location-button';
    if (location.city === baseCity) button.classList.add('is-base-location');
    button.type = 'button';
    button.dataset.city = location.city;
    button.setAttribute('aria-pressed', 'false');

    const name = document.createElement('span');
    name.className = 'activity-location-name';
    write(name, location.city, cityNames[location.city] || location.city);

    const meta = document.createElement('span');
    meta.className = 'activity-location-meta';
    const count = location.records.length;
    const enRegion = location.city === baseCity ? '3DSTAILAB base' : location.region;
    const zhRegion = location.city === baseCity ? '3DSTAILAB 所在地' : regionNames[location.region];
    write(meta, `${enRegion} · ${count} ${count === 1 ? 'activity' : 'activities'}`, `${zhRegion} · ${count} 场活动`);

    button.append(name, meta);
    button.addEventListener('click', () => {
      setActiveLocation(location.city);
      const marker = markerByCity.get(location.city);
      if (map && marker) {
        map.flyTo(location.coordinates, Math.max(map.getZoom(), 4), {
          animate: !reduceMotion,
          duration: reduceMotion ? 0 : 0.8
        });
        marker.openPopup();
      } else {
        focusAlbum(location.records[0].id);
      }
    });

    return button;
  };

  groupedLocations.forEach((location) => {
    listElement.appendChild(createLocationButton(location));
  });

  if (!window.L) {
    mapElement.classList.add('is-unavailable');
    if (statusElement) {
      write(statusElement, 'The interactive map is unavailable. Use the location index to open each activity.', '地图暂不可用。你仍可从城市列表跳转到对应的活动相册。');
    }
    return;
  }

  map = window.L.map(mapElement, {
    center: [27, 62],
    zoom: 1.75,
    zoomSnap: 0.25,
    minZoom: 1.5,
    maxZoom: 8,
    maxBounds: [[-85, -190], [85, 190]],
    worldCopyJump: true,
    scrollWheelZoom: false,
    attributionControl: true,
    zoomControl: false
  });

  const zoom = window.L.control.zoom().addTo(map);
  function labelZoom() {
    const labels = [
      ['.leaflet-control-zoom-in', pick('Zoom in', '放大')],
      ['.leaflet-control-zoom-out', pick('Zoom out', '缩小')]
    ];
    for (const [selector, label] of labels) {
      const control = zoom.getContainer()?.querySelector(selector);
      control?.setAttribute('title', label);
      control?.setAttribute('aria-label', label);
    }
  }
  labelZoom();

  window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    minZoom: 1,
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  const baseLocation = groupedLocations.find((location) => location.city === baseCity);
  const destinationLocations = groupedLocations.filter((location) => location.city !== baseCity);

  if (baseLocation) {
    destinationLocations.forEach((location, index) => {
      const route = window.L.polyline([baseLocation.coordinates, location.coordinates], {
        className: 'activity-radial-route',
        color: '#a78bfa',
        weight: 1.6,
        opacity: 0.68,
        dashArray: '4 9',
        lineCap: 'round',
        interactive: false
      }).addTo(map);

      route.getElement()?.style.setProperty('--route-delay', `${(-index * 0.22).toFixed(2)}s`);
    });
  }

  const markerIcon = window.L.divIcon({
    className: 'activity-marker-icon',
    html: '<span class="activity-marker-pulse"></span><span class="activity-marker-core"></span>',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -13]
  });

  const baseMarkerIcon = window.L.divIcon({
    className: 'activity-marker-icon activity-base-marker-icon',
    html: `
      <span class="activity-base-orbit activity-base-orbit-outer"></span>
      <span class="activity-base-orbit activity-base-orbit-inner"></span>
      <span class="activity-marker-pulse"></span>
      <span class="activity-marker-core"></span>
      <span class="activity-base-label">${pick('Zhuhai base', '珠海')}</span>
    `,
    iconSize: [52, 52],
    iconAnchor: [26, 26],
    popupAnchor: [0, -23]
  });

  const buildPopup = (location) => {
    const eventLinks = location.records.map((record) => (
      `<li><a href="#${record.id}" data-activity-target="${record.id}">${pick(record.date, record.dateZh || chineseDate(record.date))}</a></li>`
    )).join('');

    const isBase = location.city === baseCity;
    return `
      <div class="activity-map-popup${isBase ? ' is-base' : ''}">
        <strong>${pick(location.city, cityNames[location.city] || location.city)}</strong>
        <span>${isBase ? pick('3DSTAILAB base · China', '3DSTAILAB 所在地 · 中国') : pick(location.region, regionNames[location.region])}</span>
        <ul>${eventLinks}</ul>
      </div>
    `;

  };

  groupedLocations.forEach((location) => {
    const isBase = location.city === baseCity;
    const marker = window.L.marker(location.coordinates, {
      icon: isBase ? baseMarkerIcon : markerIcon,
      zIndexOffset: isBase ? 1000 : 0
    })
      .addTo(map)
      .bindPopup(buildPopup(location), { closeButton: false, offset: [0, -4] });

    marker.on('click', () => {
      setActiveLocation(location.city);
    });

    markerByCity.set(location.city, marker);
  });

  document.addEventListener('site-language-change', () => {
    labelZoom();
    for (const location of groupedLocations) {
      markerByCity.get(location.city)?.setPopupContent(buildPopup(location));
    }
    const baseLabel = mapElement.querySelector('.activity-base-label');
    if (baseLabel) baseLabel.textContent = pick('Zhuhai base', '珠海');
  });
  setActiveLocation(baseCity);

  mapElement.addEventListener('click', (event) => {
    const activityLink = event.target.closest('[data-activity-target]');
    if (!activityLink) return;
    event.preventDefault();
    focusAlbum(activityLink.dataset.activityTarget);
  });

  if (statusElement) {
    write(statusElement, `Zhuhai base connected to ${destinationLocations.length} activity locations. Drag to explore and use +/− to zoom.`,
      `地图从珠海连到另外 ${destinationLocations.length} 个活动地点。拖动地图或用 +/− 缩放，点击标记查看活动。`);
  }

  window.setTimeout(() => map.invalidateSize(), 0);
})();
