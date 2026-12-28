import type { DisasterEventType, DisasterStatus } from '../types/disasters';
import type { VesselCategory } from '../types/vessels';
import type { WeatherConditionKey } from '../config/services';

export type Language = 'az' | 'en';

export interface Translations {
  appName: string;
  appSubtitle: string;
  nav: {
    map: string;
    feed: string;
    weather: string;
    economy: string;
    analytics: string;
  };
  serviceStatus: {
    disasters: string;
    transport: string;
    weather: string;
    economy: string;
    idle: string;
    live: string;
    offline: string;
  };
  offlineBanner: {
    message: string;
    retry: string;
  };
  controls: {
    autoRefresh: string;
    refreshNow: string;
    toggleSidebar: string;
    themeDark: string;
    themeLight: string;
    reset: string;
    apply: string;
    close: string;
    back: string;
  };
  sidebar: {
    layers: string;
    disasters: string;
    vessels: string;
    weather: string;
    disastersLayer: string;
    vesselsLayer: string;
    weatherLayer: string;
    syncBbox: string;
    syncBboxHint: string;
    regions: string;
    regionNames: {
      global: string;
      baltic: string;
      caucasus: string;
      pacific: string;
    };
  };
  disasterFilters: {
    searchPlaceholder: string;
    eventTypes: string;
    allTypes: string;
    status: string;
    allStatuses: string;
    source: string;
    allSources: string;
    severity: string;
    allSeverities: string;
    magnitudeRange: string;
    minMag: string;
    maxMag: string;
    dateRange: string;
    from: string;
    to: string;
    radiusSearch: string;
    lat: string;
    lon: string;
    radiusKm: string;
    pickOnMap: string;
    pickingActive: string;
    clearRadius: string;
    limit: string;
  };
  vesselFilters: {
    searchPlaceholder: string;
    maxAge: string;
    minutes: string;
    categories: string;
    allCategories: string;
    customMinutes: string;
    movingOnly: string;
    weeklyTracks: string;
    weeklyTracksHint: string;
    weeklyTracksLoading: string;
    weeklyTracksLoaded: string;
    weeklyTracksCapped: string;
  };
  eventTypes: Record<DisasterEventType, string>;
  statuses: Record<DisasterStatus, string>;
  vesselCategories: Record<VesselCategory, string>;
  navStatuses: Record<number, string>;
  map: {
    cursor: string;
    zoom: string;
    disastersCount: string;
    vesselsCount: string;
    weatherCount: string;
    legend: string;
    pickingHint: string;
    attribution: string;
    noHeading: string;
  };
  drawer: {
    disasterTitle: string;
    vesselTitle: string;
    weatherTitle: string;
    loading: string;
    error: string;
    flyTo: string;
    openSource: string;
    externalId: string;
    source: string;
    status: string;
    severity: string;
    magnitude: string;
    depth: string;
    coordinates: string;
    occurredAt: string;
    closedAt: string;
    sourceUpdatedAt: string;
    ingestedAt: string;
    version: string;
    areaPolygon: string;
    hasAreaPolygon: string;
    description: string;
    historyTitle: string;
    noHistory: string;
    archivedAt: string;
    mmsi: string;
    imo: string;
    callSign: string;
    shipType: string;
    destination: string;
    eta: string;
    speed: string;
    course: string;
    heading: string;
    navStatus: string;
    positionTime: string;
    dimensions: string;
    draught: string;
    length: string;
    width: string;
    metadataUpdated: string;
    trackTitle: string;
    showTrack: string;
    fitTrack: string;
    trackRange: string;
    speedProfile: string;
    noTrack: string;
    knots: string;
    km: string;
    meters: string;
    prev: string;
    next: string;
    pageOf: string;
  };
  table: {
    title: string;
    subtitle: string;
    totalRecords: string;
    sortBy: string;
    sortOptions: {
      occurredDesc: string;
      occurredAsc: string;
      magDesc: string;
      magAsc: string;
    };
    columns: {
      title: string;
      type: string;
      status: string;
      source: string;
      magnitude: string;
      depth: string;
      coords: string;
      occurredAt: string;
      actions: string;
    };
    inspect: string;
    locate: string;
    empty: string;
    error: string;
    showing: string;
  };
  weather: {
    conditions: Record<WeatherConditionKey, string>;
    countryFilter: string;
    countryPlaceholder: string;
    inspectPoint: string;
    inspectingPoint: string;
    inspectHint: string;
    pointTitle: string;
    trackCity: string;
    tracked: string;
    trackingAdded: string;
    staleBadge: string;
    lastSynced: string;
    temp: string;
    wind: string;
    precipitation: string;
    rainProb: string;
    forecast24h: string;
    noForecast: string;
    activeAlerts: string;
    noAlerts: string;
    statistics: string;
    obsCount: string;
    minTemp: string;
    avgTemp: string;
    maxTemp: string;
    minWind: string;
    avgWind: string;
    maxWind: string;
    enabled: string;
    disabled: string;
    enable: string;
    disable: string;
    stationsTitle: string;
    viewTitle: string;
    viewSubtitle: string;
    tabLocations: string;
    tabObservations: string;
    searchCityPlaceholder: string;
    searchCityBtn: string;
    addCity: string;
    alreadyTracked: string;
    addPreset24: string;
    presetAdded: string;
    editLocation: string;
    saveLocation: string;
    cancel: string;
    city: string;
    countryCode: string;
    allCountries: string;
    allStates: string;
    onlyEnabled: string;
    onlyDisabled: string;
    sourcePlaceholder: string;
    nearPlaceholder: string;
    loadMore: string;
    resetCursor: string;
    noObservations: string;
    noSearchResults: string;
    warmestCities: string;
    coldestCities: string;
    tempComparison: string;
    avgGlobalTemp: string;
    trackedStations: string;
    units: {
      c: string;
      kmh: string;
    };
  };
  economy: {
    title: string;
    subtitle: string;
    baseCurrency: string;
    customBase: string;
    latestRates: string;
    updatedAt: string;
    converter: string;
    amount: string;
    from: string;
    to: string;
    result: string;
    swap: string;
    trendTitle: string;
    selectPair: string;
    archiveTitle: string;
    filterBase: string;
    filterQuote: string;
    allQuotes: string;
    dateFrom: string;
    dateTo: string;
    submitRates: string;
    submitModalTitle: string;
    submitModalSubtitle: string;
    addRow: string;
    removeRow: string;
    date: string;
    base: string;
    quote: string;
    rate: string;
    saveRates: string;
    saving: string;
    savedSuccess: string;
    saveError: string;
    invalidRow: string;
    noRates: string;
    noArchive: string;
    error: string;
    columns: {
      date: string;
      pair: string;
      rate: string;
      source: string;
      hash: string;
      updatedAt: string;
    };
    totalRecords: string;
    fxTickerTitle: string;
    dashboard: {
      navDashboard: string;
      navRates: string;
      navArchive: string;
      sidebarSubtitle: string;
      serviceLabel: string;
      dashboardTitle: string;
      dashboardSubtitle: string;
      apiChecking: string;
      apiConnected: string;
      apiOffline: string;
      overviewTitle: string;
      overviewSubtitle: string;
      statTotalRates: string;
      statTotalRatesDesc: string;
      statBaseCurrency: string;
      statBaseCurrencyDesc: string;
      statQuoteCurrencies: string;
      statQuoteCurrenciesDesc: string;
      statLatestData: string;
      statLatestDataDesc: string;
      converterSubtitle: string;
      amountPlaceholder: string;
      convertedAmount: string;
      calculating: string;
      loadingRate: string;
      enterValidAmount: string;
      conversionUnavailable: string;
      rateUnavailable: string;
      pairUnavailable: string;
      currentRatesTitle: string;
      currentRatesSubtitle: string;
      refreshBtn: string;
      searchQuoteLabel: string;
      searchQuotePlaceholder: string;
      sortByLabel: string;
      sortOptions: {
        quoteAsc: string;
        quoteDesc: string;
        rateAsc: string;
        rateDesc: string;
        dateDesc: string;
        dateAsc: string;
      };
      loadingRates: string;
      unableToLoadRates: string;
      noRatesFound: string;
      colQuoteCurrency: string;
      colBaseCurrency: string;
      colExchangeRate: string;
      colDate: string;
      colUpdatedAt: string;
      archiveSubtitle: string;
      archiveQuotePlaceholder: string;
      archiveSearchBtn: string;
      archivePrompt: string;
      archiveLoading: string;
      archiveLoadError: string;
      archiveInvalidQuote: string;
      archiveInvalidDates: string;
      pageLabel: string;
      ofLabel: string;
    };
  };
  analytics: {
    title: string;
    subtitle: string;
    totalEvents: string;
    openEvents: string;
    closedEvents: string;
    maxMagnitude: string;
    activeVessels: string;
    byEventType: string;
    bySource: string;
    statusBreakdown: string;
    vesselsByCategory: string;
    vesselSpeedDist: string;
    fxSummary: string;
    noData: string;
    error: string;
    filteredByBbox: string;
  };
  empty: {
    noDisasters: string;
    noVessels: string;
    noWeather: string;
  };
}

export const translations: Record<Language, Translations> = {
  az: {
    appName: 'WORLD MONITOR',
    appSubtitle: 'Geofəza Kəşfiyyat və Canlı Monitorinq',
    nav: {
      map: 'Xəritə',
      feed: 'Fəlakət',
      weather: 'Hava',
      economy: 'İqtisadiyyat',
      analytics: 'Analitika',
    },
    serviceStatus: {
      disasters: 'Fəlakətlər',
      transport: 'Nəqliyyat',
      weather: 'Hava',
      economy: 'İqtisadiyyat',
      idle: 'Gözləyir',
      live: 'Canlı',
      offline: 'Oflayn',
    },
    offlineBanner: {
      message: 'Mikroservislərə qoşulmaq mümkün olmadı:',
      retry: 'Yenidən yoxla',
    },
    controls: {
      autoRefresh: 'Avto-yenilə',
      refreshNow: 'İndi yenilə',
      toggleSidebar: 'Paneli aç/bağla',
      themeDark: 'Tünd tema',
      themeLight: 'Açıq tema',
      reset: 'Sıfırla',
      apply: 'Tətbiq et',
      close: 'Bağla',
      back: 'Geri',
    },
    sidebar: {
      layers: 'Laylar',
      disasters: 'Fəlakət',
      vessels: 'Gəmi',
      weather: 'Hava',
      disastersLayer: 'Təbii Fəlakətlər',
      vesselsLayer: 'Baltik Gəmiləri (AIS)',
      weatherLayer: 'Hava Stansiyaları',
      syncBbox: 'Görünüş sahəsi ilə sinxronlaşdır (bbox)',
      syncBboxHint: 'Xəritə hərəkət etdikdə sorğular yalnız görünən sahə üzrə göndərilir',
      regions: 'Sürətli bölgələr',
      regionNames: {
        global: 'Qlobal',
        baltic: 'Baltik dənizi',
        caucasus: 'Qafqaz',
        pacific: 'Sakit okean',
      },
    },
    disasterFilters: {
      searchPlaceholder: 'Başlıq və ya ID axtar...',
      eventTypes: 'Hadisə növləri',
      allTypes: 'Hamısı',
      status: 'Status',
      allStatuses: 'Bütün statuslar',
      source: 'Mənbə',
      allSources: 'Bütün mənbələr',
      severity: 'Ciddilik',
      allSeverities: 'Hamısı',
      magnitudeRange: 'Maqnituda aralığı',
      minMag: 'Min',
      maxMag: 'Maks',
      dateRange: 'Tarix aralığı',
      from: 'Başlanğıc',
      to: 'Son',
      radiusSearch: 'Radius üzrə axtarış',
      lat: 'Enlik (Lat)',
      lon: 'Uzunluq (Lon)',
      radiusKm: 'Radius (km)',
      pickOnMap: 'Xəritədən seç',
      pickingActive: 'Xəritəyə klikləyin...',
      clearRadius: 'Təmizlə',
      limit: 'GeoJSON limiti',
    },
    vesselFilters: {
      searchPlaceholder: 'Gəmi adı, MMSI, təyinat...',
      maxAge: 'Maks. yenilənmə yaşı',
      minutes: 'dəq',
      categories: 'Gəmi kateqoriyaları',
      allCategories: 'Hamısı',
      customMinutes: 'Xüsusi (dəq)',
      movingOnly: 'Yalnız hərəkətdə olanlar (≥ 0.5 kn)',
      weeklyTracks: 'Son 1 həftəlik trayektoriyalar (7g)',
      weeklyTracksHint: 'DB-dən son 7 günün marşrut xətlərini xəritədə göstər',
      weeklyTracksLoading: 'Trayektoriyalar yüklənir',
      weeklyTracksLoaded: 'trayektoriya göstərilir',
      weeklyTracksCapped: 'ilk 60 gəmi',
    },
    eventTypes: {
      EARTHQUAKE: 'Zəlzələ',
      DROUGHT: 'Quraqlıq',
      DUST_HAZE: 'Toz / Duman',
      FLOODS: 'Daşqın',
      LANDSLIDES: 'Torpaq sürüşməsi',
      MANMADE: 'Texnogen',
      SEA_LAKE_ICE: 'Dəniz / Göl buzu',
      SEVERE_STORMS: 'Güclü fırtına',
      SNOW: 'Qar',
      TEMP_EXTREMES: 'Temperatur ekstremi',
      VOLCANOES: 'Vulkan',
      WATER_COLOR: 'Su rəngi dəyişməsi',
      WILDFIRES: 'Meşə yanğını',
      UNKNOWN: 'Naməlum',
    },
    statuses: {
      OPEN: 'Açıq',
      CLOSED: 'Bağlı',
      DELETED: 'Silinib',
    },
    vesselCategories: {
      CARGO: 'Yük gəmisi',
      TANKER: 'Tanker',
      PASSENGER: 'Sərnişin',
      FISHING: 'Balıqçı',
      OTHER: 'Digər',
      UNKNOWN: 'Naməlum',
    },
    navStatuses: {
      0: 'Mühərriklə hərəkətdə',
      1: 'Lövbərdə',
      2: 'İdarəolunmur',
      3: 'Manevr məhdud',
      4: 'Suya oturma məhdud',
      5: 'Körpüdə bağlı',
      6: 'Quru yerdə',
      7: 'Balıq ovunda',
      8: 'Yelkənlə hərəkətdə',
      9: 'Təyin olunmayıb (HSC)',
      10: 'Təyin olunmayıb (WIG)',
      11: 'Yedəkdə (arxadan)',
      12: 'Yedəkdə (itələmə)',
      13: 'Ehtiyat',
      14: 'AIS-SART aktiv',
      15: 'Müəyyən edilməyib',
    },
    map: {
      cursor: 'Kursor',
      zoom: 'Zoom',
      disastersCount: 'Fəlakət',
      vesselsCount: 'Gəmi',
      weatherCount: 'Stansiya',
      legend: 'Leqenda',
      pickingHint: 'Radius mərkəzini təyin etmək üçün xəritəyə klikləyin (Esc — ləğv)',
      attribution: 'USGS · NASA EONET · Fintraffic CC BY 4.0 · Open-Meteo',
      noHeading: 'Yoxdur',
    },
    drawer: {
      disasterTitle: 'Fəlakət Təfərrüatı',
      vesselTitle: 'Gəmi Təfərrüatı',
      weatherTitle: 'Hava Stansiyası',
      loading: 'Yüklənir...',
      error: 'Məlumat yüklənmədi.',
      flyTo: 'Xəritədə göstər',
      openSource: 'Mənbəni aç',
      externalId: 'Xarici ID',
      source: 'Mənbə',
      status: 'Status',
      severity: 'Ciddilik',
      magnitude: 'Maqnituda',
      depth: 'Dərinlik',
      coordinates: 'Koordinatlar',
      occurredAt: 'Baş verib',
      closedAt: 'Bağlanıb',
      sourceUpdatedAt: 'Mənbə yenilənməsi',
      ingestedAt: 'Sistemə daxil olma',
      version: 'Versiya',
      areaPolygon: 'Ərazi həndəsəsi',
      hasAreaPolygon: 'Poliqon mövcuddur',
      description: 'Təsvir',
      historyTitle: 'Versiya Tarixçəsi',
      noHistory: 'Arxiv tarixçəsi tapılmadı.',
      archivedAt: 'Arxivləndi',
      mmsi: 'MMSI',
      imo: 'IMO',
      callSign: 'Çağırış nişanı',
      shipType: 'Gəmi tipi kodu',
      destination: 'Təyinat',
      eta: 'Təxmini çatma (ETA)',
      speed: 'Sürət',
      course: 'Kurs (COG)',
      heading: 'İstiqamət (HDG)',
      navStatus: 'Naviqasiya statusu',
      positionTime: 'Son mövqe vaxtı',
      dimensions: 'Ölçülər',
      draught: 'Oturma',
      length: 'Uzunluq',
      width: 'Eni',
      metadataUpdated: 'Metadata yenilənməsi',
      trackTitle: 'Keçdiyi Yol (Track)',
      showTrack: 'Xəritədə göstər',
      fitTrack: 'Marşruta fokuslan',
      trackRange: 'Vaxt aralığı',
      speedProfile: 'Sürət profili (knot)',
      noTrack: 'Bu vaxt aralığında marşrut məlumatı yoxdur.',
      knots: 'kn',
      km: 'km',
      meters: 'm',
      prev: 'Əvvəlki',
      next: 'Növbəti',
      pageOf: 'Səhifə',
    },
    table: {
      title: 'Fəlakət Axını',
      subtitle: 'Səhifələnmiş və filtrlənmiş təbii fəlakət qeydləri',
      totalRecords: 'qeyd',
      sortBy: 'Sıralama',
      sortOptions: {
        occurredDesc: 'Tarix (Yeni → Köhnə)',
        occurredAsc: 'Tarix (Köhnə → Yeni)',
        magDesc: 'Maqnituda (Yüksək → Aşağı)',
        magAsc: 'Maqnituda (Aşağı → Yüksək)',
      },
      columns: {
        title: 'Başlıq',
        type: 'Növ',
        status: 'Status',
        source: 'Mənbə',
        magnitude: 'Maqnituda',
        depth: 'Dərinlik',
        coords: 'Koordinat',
        occurredAt: 'Baş vermə tarixi',
        actions: 'Əməliyyat',
      },
      inspect: 'Bax',
      locate: 'Xəritə',
      empty: 'Seçilmiş filtrlərə uyğun fəlakət tapılmadı.',
      error: 'Siyahı yüklənmədi.',
      showing: 'Göstərilir',
    },
    weather: {
      conditions: {
        clear: 'Açıq səma',
        partlyCloudy: 'Qismən buludlu',
        overcast: 'Buludlu',
        fog: 'Duman',
        drizzle: 'Çisək',
        rain: 'Yağış',
        freezingRain: 'Sulu qar / buzlaşma',
        snow: 'Qar',
        showers: 'Leysan',
        thunderstorm: 'Şimşəkli fırtına',
        unknown: 'Naməlum',
      },
      countryFilter: 'Ölkə kodu',
      countryPlaceholder: 'Məs: AZ, FI, TR...',
      inspectPoint: 'Xəritədə nöqtə havası',
      inspectingPoint: 'Xəritəyə klikləyin...',
      inspectHint: 'İstənilən nöqtənin cari havasını yoxlamaq üçün xəritəyə klikləyin (Esc — ləğv)',
      pointTitle: 'Nöqtə üzrə cari hava',
      trackCity: 'İzləməyə əlavə et',
      tracked: 'İzlənilir',
      trackingAdded: 'Şəhər izləmə siyahısına əlavə edildi',
      staleBadge: 'Köhnəlmiş data',
      lastSynced: 'Son sinxronizasiya',
      temp: 'Temperatur',
      wind: 'Külək',
      precipitation: 'Yağıntı ehtimalı',
      rainProb: 'Yağış ehtimalı',
      forecast24h: '24 saatlıq proqnoz',
      noForecast: 'Proqnoz məlumatı yoxdur.',
      activeAlerts: 'Aktiv rəsmi xəbərdarlıqlar',
      noAlerts: 'Bu məkan üçün aktiv xəbərdarlıq yoxdur.',
      statistics: 'Temperatur və külək statistikası',
      obsCount: 'Müşahidə sayı',
      minTemp: 'Min temp',
      avgTemp: 'Orta temp',
      maxTemp: 'Maks temp',
      minWind: 'Min külək',
      avgWind: 'Orta külək',
      maxWind: 'Maks külək',
      enabled: 'Aktiv',
      disabled: 'Deaktiv',
      enable: 'Aktiv et',
      disable: 'Deaktiv et',
      stationsTitle: 'Hava Stansiyaları',
      viewTitle: 'Hava Monitorinqi və İdarəetmə',
      viewSubtitle: 'İzlənilən məkanların idarəsi, qlobal axtarış və müşahidə jurnalı',
      tabLocations: 'İzlənilən məkanlar',
      tabObservations: 'Müşahidə axını',
      searchCityPlaceholder: 'Dünya üzrə şəhər axtar (məs: London, Baku)...',
      searchCityBtn: 'Axtar',
      addCity: 'Əlavə et',
      alreadyTracked: 'Artıq izlənilir',
      addPreset24: '24 qlobal paytaxt əlavə et',
      presetAdded: 'paytaxt əlavə olundu',
      editLocation: 'Redaktə et',
      saveLocation: 'Yadda saxla',
      cancel: 'Ləğv et',
      city: 'Şəhər',
      countryCode: 'Ölkə kodu',
      allCountries: 'Bütün ölkələr',
      allStates: 'Hamısı',
      onlyEnabled: 'Yalnız aktivlər',
      onlyDisabled: 'Yalnız deaktivlər',
      sourcePlaceholder: 'Mənbə (open_meteo...)',
      nearPlaceholder: 'lat,lon',
      loadMore: 'Daha çox yüklə',
      resetCursor: 'Başa qayıt',
      noObservations: 'Filtrlərə uyğun müşahidə tapılmadı.',
      noSearchResults: 'Axtarış üzrə nəticə tapılmadı.',
      warmestCities: 'Ən isti şəhərlər',
      coldestCities: 'Ən soyuq şəhərlər',
      tempComparison: 'Stansiyalar üzrə temperatur (°C)',
      avgGlobalTemp: 'Orta qlobal temp',
      trackedStations: 'Hava stansiyaları',
      units: {
        c: '°C',
        kmh: 'km/s',
      },
    },
    economy: {
      title: 'Valyuta Məzənnələri & İqtisadiyyat',
      subtitle: 'Go Economy mikroservisi — canlı məzənnələr, konvertor və arxiv',
      baseCurrency: 'Əsas valyuta',
      customBase: 'Digər (məs: CHF)',
      latestRates: 'Son Məzənnələr',
      updatedAt: 'Yeniləndi',
      converter: 'Valyuta Konvertoru',
      amount: 'Məbləğ',
      from: 'Haradan',
      to: 'Haraya',
      result: 'Nəticə',
      swap: 'Yerini dəyiş',
      trendTitle: 'Tarixi məzənnə trendi',
      selectPair: 'Cütlük seç',
      archiveTitle: 'Məzənnə Arxivi',
      filterBase: 'Əsas',
      filterQuote: 'Qarşılıq',
      allQuotes: 'Bütün valyutalar',
      dateFrom: 'Tarixdən',
      dateTo: 'Tarixə',
      submitRates: 'Məzənnə əlavə et',
      submitModalTitle: 'Yeni məzənnələr göndər',
      submitModalSubtitle: 'POST /api/v1/exchange-rates (PascalCase: Date, Base, Quote, Rate)',
      addRow: 'Sətir əlavə et',
      removeRow: 'Sil',
      date: 'Tarix',
      base: 'Base',
      quote: 'Quote',
      rate: 'Rate',
      saveRates: 'Göndər',
      saving: 'Göndərilir...',
      savedSuccess: 'Məzənnələr uğurla yadda saxlanıldı!',
      saveError: 'Məzənnələri yadda saxlamaq mümkün olmadı.',
      invalidRow: 'Bütün sətirlərdə etibarlı 3 hərfli kod və 0-dan böyük məzənnə olmalıdır.',
      noRates: 'Bu əsas valyuta üçün məzənnə tapılmadı.',
      noArchive: 'Filtrlərə uyğun arxiv qeydi tapılmadı.',
      error: 'Məzənnələr yüklənmədi.',
      columns: {
        date: 'Tarix',
        pair: 'Valyuta cütlüyü',
        rate: 'Məzənnə',
        source: 'Mənbə ID',
        hash: 'Hash',
        updatedAt: 'Yenilənmə',
      },
      totalRecords: 'arxiv qeydi',
      fxTickerTitle: 'FX Məzənnələri',
      dashboard: {
        navDashboard: 'İdarə paneli',
        navRates: 'Məzənnələr',
        navArchive: 'Arxiv datası',
        sidebarSubtitle: 'İqtisadiyyat Paneli',
        serviceLabel: 'İqtisadiyyat Servisi',
        dashboardTitle: 'İqtisadiyyat Paneli',
        dashboardSubtitle: 'Qlobal valyuta məzənnələrini izləyin.',
        apiChecking: 'API yoxlanılır...',
        apiConnected: 'API Bağlıdır',
        apiOffline: 'API Oflayn',
        overviewTitle: 'İcmal',
        overviewSubtitle: 'Cari valyuta məzənnəsi statistikası.',
        statTotalRates: 'Ümumi Məzənnələr',
        statTotalRatesDesc: 'Mövcud valyuta cütlükləri',
        statBaseCurrency: 'Əsas Valyuta',
        statBaseCurrencyDesc: 'Seçilmiş əsas valyuta',
        statQuoteCurrencies: 'Qarşılıq Valyutalar',
        statQuoteCurrenciesDesc: 'Fərqli valyuta sayı',
        statLatestData: 'Son Məlumat',
        statLatestDataDesc: 'Ən son mövcud məzənnə tarixi',
        converterSubtitle: 'Verilənlər bazasındakı məzənnələrlə valyuta çevirin.',
        amountPlaceholder: 'Məbləğ daxil edin',
        convertedAmount: 'Çevrilmiş Məbləğ',
        calculating: 'Hesablanır...',
        loadingRate: 'Məzənnə yüklənir...',
        enterValidAmount: 'Etibarlı məbləğ daxil edin.',
        conversionUnavailable: 'Çevirmə mümkün olmadı.',
        rateUnavailable: 'Məzənnə mövcud deyil',
        pairUnavailable: 'valyuta cütlüyü mövcud deyil.',
        currentRatesTitle: 'Cari Valyuta Məzənnələri',
        currentRatesSubtitle: 'Ən son mövcud valyuta məzənnələri.',
        refreshBtn: '↻ Yenilə',
        searchQuoteLabel: 'Qarşılıq Valyuta Axtar',
        searchQuotePlaceholder: 'Valyuta axtar...',
        sortByLabel: 'Sıralama',
        sortOptions: {
          quoteAsc: 'Valyuta A-Z',
          quoteDesc: 'Valyuta Z-A',
          rateAsc: 'Məzənnə: Aşağı → Yuxarı',
          rateDesc: 'Məzənnə: Yuxarı → Aşağı',
          dateDesc: 'Ən yeni tarix',
          dateAsc: 'Ən köhnə tarix',
        },
        loadingRates: 'Valyuta məzənnələri yüklənir...',
        unableToLoadRates: 'Valyuta məzənnələrini yükləmək mümkün olmadı.',
        noRatesFound: 'Valyuta məzənnəsi tapılmadı.',
        colQuoteCurrency: 'Qarşılıq Valyuta',
        colBaseCurrency: 'Əsas Valyuta',
        colExchangeRate: 'Məzənnə',
        colDate: 'Tarix',
        colUpdatedAt: 'Yenilənib',
        archiveSubtitle: 'Tarixi valyuta məzənnəsi qeydlərini axtarın.',
        archiveQuotePlaceholder: 'məs. AZN',
        archiveSearchBtn: 'Arxivdə axtar',
        archivePrompt: 'Arxiv qeydlərini görmək üçün axtarış edin.',
        archiveLoading: 'Arxiv qeydləri yüklənir...',
        archiveLoadError: 'Arxiv qeydlərini yükləmək mümkün olmadı.',
        archiveInvalidQuote: 'Qarşılıq valyuta dəqiq 3 hərfdən ibarət olmalıdır.',
        archiveInvalidDates: 'Başlanğıc tarixi son tarixdən sonra ola bilməz.',
        pageLabel: 'Səhifə',
        ofLabel: '/',
      },
    },
    analytics: {
      title: 'Analitika & Statistika',
      subtitle: 'Təbii fəlakət, Baltik donanması, hava və valyuta icmalı',
      totalEvents: 'Ümumi hadisə',
      openEvents: 'Aktiv (Açıq)',
      closedEvents: 'Bağlanmış',
      maxMagnitude: 'Maks. maqnituda',
      activeVessels: 'Aktiv gəmilər',
      byEventType: 'Hadisə növünə görə bölgü',
      bySource: 'Mənbəyə görə bölgü',
      statusBreakdown: 'Status bölgüsü',
      vesselsByCategory: 'Gəmilər (kateqoriyaya görə)',
      vesselSpeedDist: 'Gəmi sürət bölgüsü (knot)',
      fxSummary: 'Əsas valyuta məzənnələri (USD)',
      noData: 'Məlumat yoxdur',
      error: 'Statistika yüklənmədi.',
      filteredByBbox: 'Görünüş sahəsi (bbox) filtri aktivdir',
    },
    empty: {
      noDisasters: 'Filtrlərə uyğun fəlakət yoxdur',
      noVessels: 'Filtrlərə uyğun gəmi yoxdur',
      noWeather: 'Hava stansiyası tapılmadı',
    },
  },
  en: {
    appName: 'WORLD MONITOR',
    appSubtitle: 'Geospatial Intelligence & Live Telemetry',
    nav: {
      map: 'Map',
      feed: 'Disasters',
      weather: 'Weather',
      economy: 'Economy',
      analytics: 'Analytics',
    },
    serviceStatus: {
      disasters: 'Disasters',
      transport: 'Transport',
      weather: 'Weather',
      economy: 'Economy',
      idle: 'Idle',
      live: 'Live',
      offline: 'Offline',
    },
    offlineBanner: {
      message: 'Unable to reach microservices:',
      retry: 'Retry',
    },
    controls: {
      autoRefresh: 'Auto-refresh',
      refreshNow: 'Refresh now',
      toggleSidebar: 'Toggle sidebar',
      themeDark: 'Dark theme',
      themeLight: 'Light theme',
      reset: 'Reset',
      apply: 'Apply',
      close: 'Close',
      back: 'Back',
    },
    sidebar: {
      layers: 'Layers',
      disasters: 'Disasters',
      vessels: 'Vessels',
      weather: 'Weather',
      disastersLayer: 'Natural Disasters',
      vesselsLayer: 'Baltic Vessels (AIS)',
      weatherLayer: 'Weather Stations',
      syncBbox: 'Sync with viewport (bbox)',
      syncBboxHint: 'Filter API requests dynamically to visible map bounds',
      regions: 'Quick Regions',
      regionNames: {
        global: 'Global',
        baltic: 'Baltic Sea',
        caucasus: 'Caucasus',
        pacific: 'Pacific Ring',
      },
    },
    disasterFilters: {
      searchPlaceholder: 'Search title or ID...',
      eventTypes: 'Event Types',
      allTypes: 'All',
      status: 'Status',
      allStatuses: 'All statuses',
      source: 'Source',
      allSources: 'All sources',
      severity: 'Severity',
      allSeverities: 'All',
      magnitudeRange: 'Magnitude Range',
      minMag: 'Min',
      maxMag: 'Max',
      dateRange: 'Date Range',
      from: 'From',
      to: 'To',
      radiusSearch: 'Radius Search',
      lat: 'Latitude',
      lon: 'Longitude',
      radiusKm: 'Radius (km)',
      pickOnMap: 'Pick on map',
      pickingActive: 'Click on the map...',
      clearRadius: 'Clear',
      limit: 'GeoJSON limit',
    },
    vesselFilters: {
      searchPlaceholder: 'Name, MMSI, destination...',
      maxAge: 'Max position age',
      minutes: 'min',
      categories: 'Vessel Categories',
      allCategories: 'All',
      customMinutes: 'Custom (min)',
      movingOnly: 'Moving only (≥ 0.5 kn)',
      weeklyTracks: 'Last 7-day trajectories (7d)',
      weeklyTracksHint: 'Load & render 7-day vessel routes from DB on the map',
      weeklyTracksLoading: 'Loading trajectories',
      weeklyTracksLoaded: 'trajectories shown',
      weeklyTracksCapped: 'top 60 vessels',
    },
    eventTypes: {
      EARTHQUAKE: 'Earthquake',
      DROUGHT: 'Drought',
      DUST_HAZE: 'Dust & Haze',
      FLOODS: 'Floods',
      LANDSLIDES: 'Landslides',
      MANMADE: 'Manmade',
      SEA_LAKE_ICE: 'Sea & Lake Ice',
      SEVERE_STORMS: 'Severe Storms',
      SNOW: 'Snow',
      TEMP_EXTREMES: 'Temp Extremes',
      VOLCANOES: 'Volcanoes',
      WATER_COLOR: 'Water Color',
      WILDFIRES: 'Wildfires',
      UNKNOWN: 'Unknown',
    },
    statuses: {
      OPEN: 'Open',
      CLOSED: 'Closed',
      DELETED: 'Deleted',
    },
    vesselCategories: {
      CARGO: 'Cargo',
      TANKER: 'Tanker',
      PASSENGER: 'Passenger',
      FISHING: 'Fishing',
      OTHER: 'Other',
      UNKNOWN: 'Unknown',
    },
    navStatuses: {
      0: 'Under way using engine',
      1: 'At anchor',
      2: 'Not under command',
      3: 'Restricted manoeuvrability',
      4: 'Constrained by draught',
      5: 'Moored',
      6: 'Aground',
      7: 'Engaged in fishing',
      8: 'Under way sailing',
      9: 'Reserved (HSC)',
      10: 'Reserved (WIG)',
      11: 'Power-driven towing astern',
      12: 'Power-driven pushing ahead',
      13: 'Reserved',
      14: 'AIS-SART active',
      15: 'Not defined',
    },
    map: {
      cursor: 'Cursor',
      zoom: 'Zoom',
      disastersCount: 'Disasters',
      vesselsCount: 'Vessels',
      weatherCount: 'Stations',
      legend: 'Legend',
      pickingHint: 'Click on the map to set radius center (Esc to cancel)',
      attribution: 'USGS · NASA EONET · Fintraffic CC BY 4.0 · Open-Meteo',
      noHeading: 'N/A',
    },
    drawer: {
      disasterTitle: 'Disaster Inspector',
      vesselTitle: 'Vessel Inspector',
      weatherTitle: 'Weather Station',
      loading: 'Loading...',
      error: 'Failed to load details.',
      flyTo: 'Fly to event',
      openSource: 'Open source',
      externalId: 'External ID',
      source: 'Source',
      status: 'Status',
      severity: 'Severity',
      magnitude: 'Magnitude',
      depth: 'Depth',
      coordinates: 'Coordinates',
      occurredAt: 'Occurred',
      closedAt: 'Closed',
      sourceUpdatedAt: 'Source Updated',
      ingestedAt: 'Ingested',
      version: 'Version',
      areaPolygon: 'Area Geometry',
      hasAreaPolygon: 'Polygon available',
      description: 'Description',
      historyTitle: 'Version History',
      noHistory: 'No archived versions found.',
      archivedAt: 'Archived',
      mmsi: 'MMSI',
      imo: 'IMO',
      callSign: 'Call Sign',
      shipType: 'Ship Type Code',
      destination: 'Destination',
      eta: 'ETA',
      speed: 'Speed (SOG)',
      course: 'Course (COG)',
      heading: 'Heading (HDG)',
      navStatus: 'Nav Status',
      positionTime: 'Position Time',
      dimensions: 'Dimensions',
      draught: 'Draught',
      length: 'Length',
      width: 'Width',
      metadataUpdated: 'Metadata Updated',
      trackTitle: 'Vessel Track',
      showTrack: 'Show on map',
      fitTrack: 'Fit track',
      trackRange: 'Time window',
      speedProfile: 'Speed Profile (knots)',
      noTrack: 'No track data available for this range.',
      knots: 'kn',
      km: 'km',
      meters: 'm',
      prev: 'Prev',
      next: 'Next',
      pageOf: 'Page',
    },
    table: {
      title: 'Disaster Feed',
      subtitle: 'Paginated and filtered natural disaster events',
      totalRecords: 'records',
      sortBy: 'Sort by',
      sortOptions: {
        occurredDesc: 'Date (Newest first)',
        occurredAsc: 'Date (Oldest first)',
        magDesc: 'Magnitude (High → Low)',
        magAsc: 'Magnitude (Low → High)',
      },
      columns: {
        title: 'Title',
        type: 'Type',
        status: 'Status',
        source: 'Source',
        magnitude: 'Magnitude',
        depth: 'Depth',
        coords: 'Coordinates',
        occurredAt: 'Occurred At',
        actions: 'Actions',
      },
      inspect: 'Inspect',
      locate: 'Locate',
      empty: 'No disasters match the current filters.',
      error: 'Failed to load disaster list.',
      showing: 'Showing',
    },
    weather: {
      conditions: {
        clear: 'Clear sky',
        partlyCloudy: 'Partly cloudy',
        overcast: 'Overcast',
        fog: 'Fog',
        drizzle: 'Drizzle',
        rain: 'Rain',
        freezingRain: 'Freezing rain',
        snow: 'Snow',
        showers: 'Rain showers',
        thunderstorm: 'Thunderstorm',
        unknown: 'Unknown',
      },
      countryFilter: 'Country code',
      countryPlaceholder: 'e.g. AZ, FI, TR...',
      inspectPoint: 'Inspect point weather',
      inspectingPoint: 'Click on map...',
      inspectHint: 'Click anywhere on the map to fetch live weather (Esc to cancel)',
      pointTitle: 'Point Weather Lookup',
      trackCity: 'Track city',
      tracked: 'Tracked',
      trackingAdded: 'City added to weather tracking',
      staleBadge: 'Stale data',
      lastSynced: 'Last synced',
      temp: 'Temperature',
      wind: 'Wind',
      precipitation: 'Precip prob.',
      rainProb: 'Rain prob.',
      forecast24h: '24-Hour Forecast',
      noForecast: 'No forecast data available.',
      activeAlerts: 'Active Official Alerts',
      noAlerts: 'No active weather alerts for this location.',
      statistics: 'Temperature & Wind Statistics',
      obsCount: 'Observations',
      minTemp: 'Min temp',
      avgTemp: 'Avg temp',
      maxTemp: 'Max temp',
      minWind: 'Min wind',
      avgWind: 'Avg wind',
      maxWind: 'Max wind',
      enabled: 'Enabled',
      disabled: 'Disabled',
      enable: 'Enable',
      disable: 'Disable',
      stationsTitle: 'Weather Stations',
      viewTitle: 'Weather Operations & Tracking',
      viewSubtitle: 'Manage tracked stations, search worldwide cities, and inspect observations',
      tabLocations: 'Tracked Locations',
      tabObservations: 'Observations',
      searchCityPlaceholder: 'Search worldwide city (e.g. London, Baku)...',
      searchCityBtn: 'Search',
      addCity: 'Track',
      alreadyTracked: 'Tracked',
      addPreset24: 'Add 24 global capitals',
      presetAdded: 'capitals added',
      editLocation: 'Edit',
      saveLocation: 'Save',
      cancel: 'Cancel',
      city: 'City',
      countryCode: 'Country code',
      allCountries: 'All countries',
      allStates: 'All',
      onlyEnabled: 'Enabled only',
      onlyDisabled: 'Disabled only',
      sourcePlaceholder: 'Source (open_meteo...)',
      nearPlaceholder: 'lat,lon',
      loadMore: 'Load more',
      resetCursor: 'Back to start',
      noObservations: 'No observations match the current filters.',
      noSearchResults: 'No matching cities found.',
      warmestCities: 'Warmest Cities',
      coldestCities: 'Coldest Cities',
      tempComparison: 'Station Temperatures (°C)',
      avgGlobalTemp: 'Avg Global Temp',
      trackedStations: 'Weather Stations',
      units: {
        c: '°C',
        kmh: 'km/h',
      },
    },
    economy: {
      title: 'Exchange Rates & Economy',
      subtitle: 'Go Economy microservice — live FX rates, converter & archive',
      baseCurrency: 'Base currency',
      customBase: 'Custom (e.g. CHF)',
      latestRates: 'Latest Exchange Rates',
      updatedAt: 'Updated',
      converter: 'Currency Converter',
      amount: 'Amount',
      from: 'From',
      to: 'To',
      result: 'Result',
      swap: 'Swap currencies',
      trendTitle: 'Historical Rate Trend',
      selectPair: 'Select pair',
      archiveTitle: 'Exchange Rate Archive',
      filterBase: 'Base',
      filterQuote: 'Quote',
      allQuotes: 'All quotes',
      dateFrom: 'From',
      dateTo: 'To',
      submitRates: 'Submit rates',
      submitModalTitle: 'Submit Exchange Rates',
      submitModalSubtitle: 'POST /api/v1/exchange-rates (PascalCase: Date, Base, Quote, Rate)',
      addRow: 'Add row',
      removeRow: 'Remove',
      date: 'Date',
      base: 'Base',
      quote: 'Quote',
      rate: 'Rate',
      saveRates: 'Submit',
      saving: 'Submitting...',
      savedSuccess: 'Exchange rates saved successfully!',
      saveError: 'Failed to submit exchange rates.',
      invalidRow: 'Each row needs valid 3-letter currency codes and a rate > 0.',
      noRates: 'No exchange rates found for this base currency.',
      noArchive: 'No archived records match the filters.',
      error: 'Failed to load exchange rates.',
      columns: {
        date: 'Date',
        pair: 'Currency Pair',
        rate: 'Rate',
        source: 'Source ID',
        hash: 'Hash',
        updatedAt: 'Updated At',
      },
      totalRecords: 'archive records',
      fxTickerTitle: 'FX Rates',
      dashboard: {
        navDashboard: 'Dashboard',
        navRates: 'Exchange Rates',
        navArchive: 'Archived Data',
        sidebarSubtitle: 'Economy Dashboard',
        serviceLabel: 'Economy Service',
        dashboardTitle: 'Economy Dashboard',
        dashboardSubtitle: 'Monitor global currency exchange rates.',
        apiChecking: 'Checking API...',
        apiConnected: 'API Connected',
        apiOffline: 'API Offline',
        overviewTitle: 'Overview',
        overviewSubtitle: 'Current exchange rate statistics.',
        statTotalRates: 'Total Exchange Rates',
        statTotalRatesDesc: 'Available currency pairs',
        statBaseCurrency: 'Base Currency',
        statBaseCurrencyDesc: 'Selected base currency',
        statQuoteCurrencies: 'Quote Currencies',
        statQuoteCurrenciesDesc: 'Different currencies',
        statLatestData: 'Latest Data',
        statLatestDataDesc: 'Latest available rate date',
        converterSubtitle: 'Convert currencies using rates from your database.',
        amountPlaceholder: 'Enter amount',
        convertedAmount: 'Converted Amount',
        calculating: 'Calculating...',
        loadingRate: 'Loading exchange rate...',
        enterValidAmount: 'Enter a valid amount.',
        conversionUnavailable: 'Conversion unavailable.',
        rateUnavailable: 'Exchange rate unavailable',
        pairUnavailable: 'exchange rate is not available.',
        currentRatesTitle: 'Current Exchange Rates',
        currentRatesSubtitle: 'Latest available currency exchange rates.',
        refreshBtn: '↻ Refresh',
        searchQuoteLabel: 'Search Quote Currency',
        searchQuotePlaceholder: 'Search currency...',
        sortByLabel: 'Sort By',
        sortOptions: {
          quoteAsc: 'Currency A-Z',
          quoteDesc: 'Currency Z-A',
          rateAsc: 'Rate: Low to High',
          rateDesc: 'Rate: High to Low',
          dateDesc: 'Newest Date',
          dateAsc: 'Oldest Date',
        },
        loadingRates: 'Loading exchange rates...',
        unableToLoadRates: 'Unable to load exchange rates.',
        noRatesFound: 'No exchange rates found.',
        colQuoteCurrency: 'Quote Currency',
        colBaseCurrency: 'Base Currency',
        colExchangeRate: 'Exchange Rate',
        colDate: 'Date',
        colUpdatedAt: 'Updated At',
        archiveSubtitle: 'Search historical exchange rate records.',
        archiveQuotePlaceholder: 'e.g. AZN',
        archiveSearchBtn: 'Search Archive',
        archivePrompt: 'Search for archived records.',
        archiveLoading: 'Loading archived records...',
        archiveLoadError: 'Unable to load archived records.',
        archiveInvalidQuote: 'Quote currency must contain exactly 3 letters.',
        archiveInvalidDates: 'From date cannot be later than To date.',
        pageLabel: 'Page',
        ofLabel: 'of',
      },
    },
    analytics: {
      title: 'Analytics & Telemetry',
      subtitle: 'Unified overview of disasters, Baltic fleet, weather, and FX rates',
      totalEvents: 'Total Events',
      openEvents: 'Active (Open)',
      closedEvents: 'Closed',
      maxMagnitude: 'Max Magnitude',
      activeVessels: 'Active Vessels',
      byEventType: 'Events by Type',
      bySource: 'Events by Source',
      statusBreakdown: 'Status Breakdown',
      vesselsByCategory: 'Vessels by Category',
      vesselSpeedDist: 'Vessel Speed Distribution (kn)',
      fxSummary: 'Key Exchange Rates (USD)',
      noData: 'No data available',
      error: 'Failed to load analytics.',
      filteredByBbox: 'Filtered by current map viewport (bbox)',
    },
    empty: {
      noDisasters: 'No disasters match filters',
      noVessels: 'No vessels match filters',
      noWeather: 'No weather stations found',
    },
  },
};
