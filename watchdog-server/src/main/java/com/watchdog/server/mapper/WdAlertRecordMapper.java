package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdAlertRecord;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WdAlertRecordMapper extends BaseMapper<WdAlertRecord> {
}
