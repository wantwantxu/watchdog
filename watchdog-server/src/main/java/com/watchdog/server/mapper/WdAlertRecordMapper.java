package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdAlertRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * 告警记录表 Mapper。
 */
@Mapper
public interface WdAlertRecordMapper extends BaseMapper<WdAlertRecord> {
}
