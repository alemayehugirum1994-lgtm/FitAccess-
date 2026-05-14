import { useEffect, useState } from "react";
import { Table, Card, Typography, Space, Tag, Badge } from "antd";
import { supabase } from "../../lib/supabase";
import dayjs from "dayjs";

export const SubscriptionsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("subscriptions").select("*, packages(name, tier), profiles(full_name, phone)")
      .order("created_at", { ascending: false })
      .then(({ data }) => { setData(data ?? []); setLoading(false); });
  }, []);

  const columns = [
    {
      title: "Member", render: (_: any, r: any) => (
        <Space direction="vertical" size={0}>
          <Typography.Text strong>{r.profiles?.full_name}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>{r.profiles?.phone}</Typography.Text>
        </Space>
      )
    },
    {
      title: "Package", render: (_: any, r: any) => (
        <Tag color={{ basic: "default", basic_plus: "green", platinum: "gold" }[r.packages?.tier as string]}>
          {r.packages?.name}
        </Tag>
      )
    },
    { title: "Billing", dataIndex: "billing_cycle", render: (c: string) => <Tag>{c}</Tag> },
    { title: "Amount", dataIndex: "amount_paid", render: (a: number) => `Br ${a}` },
    {
      title: "Expires", dataIndex: "end_date", render: (d: string) => {
        if (!d) return "—";
        const days = dayjs(d).diff(dayjs(), "day");
        return (
          <Space direction="vertical" size={0}>
            <Typography.Text>{dayjs(d).format("MMM D, YYYY")}</Typography.Text>
            <Typography.Text type={days < 14 ? "danger" : "secondary"} style={{ fontSize: 11 }}>
              {days > 0 ? `${days} days left` : "Expired"}
            </Typography.Text>
          </Space>
        );
      }
    },
    { title: "Status", dataIndex: "status", render: (s: string) => <Badge status={s === "active" ? "success" : "default"} text={s} /> },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Typography.Title level={3} style={{ margin: 0 }}>Subscriptions</Typography.Title>
      <Card bordered={false}>
        <Table dataSource={data} columns={columns} rowKey="id" loading={loading} />
      </Card>
    </Space>
  );
};
