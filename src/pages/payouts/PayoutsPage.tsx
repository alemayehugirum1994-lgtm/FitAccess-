import { useEffect, useState } from "react";
import { Table, Card, Typography, Space, Tag } from "antd";
import { supabase } from "../../lib/supabase";

export const PayoutsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("partner_payout_summary").select("*")
      .then(({ data }) => { setData(data ?? []); setLoading(false); });
  }, []);

  const columns = [
    { title: "Partner", dataIndex: "partner_name", render: (n: string) => <Typography.Text strong>{n}</Typography.Text> },
    { title: "Month", dataIndex: "month_year" },
    { title: "Total Visits", dataIndex: "total_visits" },
    { title: "Rate", dataIndex: "per_visit_rate", render: (r: number) => `Br ${r}` },
    { title: "Amount Due", dataIndex: "amount_due", render: (a: number) => <Typography.Text strong style={{ color: "#1B8A5A" }}>Br {Number(a).toFixed(0)}</Typography.Text> },
    { title: "Status", render: () => <Tag color="orange">Pending</Tag> },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Typography.Title level={3} style={{ margin: 0 }}>Partner Payouts</Typography.Title>
      <Card bordered={false}>
        <Table dataSource={data} columns={columns} rowKey="partner_id" loading={loading} />
      </Card>
    </Space>
  );
};
