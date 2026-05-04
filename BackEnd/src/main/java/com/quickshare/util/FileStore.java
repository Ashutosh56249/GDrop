package com.quickshare.util;

import java.time.LocalDateTime;
import java.util.concurrent.ConcurrentHashMap;

public class FileStore {
    public static ConcurrentHashMap<String, LocalDateTime> fileExpiryMap=new ConcurrentHashMap<>();
    public static ConcurrentHashMap<String, Boolean> oneTimeMap = new ConcurrentHashMap<>();
}
