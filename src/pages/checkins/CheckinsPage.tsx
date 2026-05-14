import { useEffect, useState } from "react";
import { Table, Card, Typography, Space, Tag } ;
import { supabase } from "../../lib/supabase";
import dayjs from "dayjs";

export const CheckinsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("checkins")
      .select("*, partners(name, category), profiles(full_name, member_code)")
      .order("checked_in_at", { ascending: false })
      .limit(100)
      .then(({ data }) => { setData(data ?? []); setLoading(false); });
  }, []);

  const columns = [
    {
      title: "Member", render: (_: any, r: any) => (
        <Space direction="vertical" size={0}>
          <Typography.Text strong>{r.profiles?.full_name}</Typography.Text>
          <Typography.Text code style={{ fontSize: 11 }}>{r.profiles?.member_code}</Typography.Text>
        </Space>
      )
    },
    {
      title: "Facility", render: (_: any, r: any) => (
        <Space direction="vertical" size={0}>
          <Typography.Text>{r.partners?.name}</Typography.Text>
          <Tag style={{ fontSize: 10 }}>{r.partners?.category}</Tag>
        </Space>
      )
    },
    { title: "Date & Time", dataIndex: "checked_in_at", render: (d: string) => dayjs(d).format("MMM D, YYYY HH:mm") },
    { title: "Type", dataIndex: "is_offline_sync", render: (o: boolean) => o ? <Tag color="orange">Offline</Tag> : <Tag color="green">Live</Tag> },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Typography.Title level={3} style={{ margin: 0 }}>Check-in Log</Typography.Title>
      <Card bordered={false}>
        <Table dataSource={data} columns={columns} rowKey="id" loading={loading} size="small" />
      </Card>
    </Space>
  );
};
