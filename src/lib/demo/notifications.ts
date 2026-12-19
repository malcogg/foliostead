/** Sample notices for the keyless dashboard. Nothing here was received or sent. */

export const noticeTabs = ["all", "leads", "3d", "billing", "views"] as const;
export type NoticeTab = (typeof noticeTabs)[number];

export type NoticePane = Exclude<NoticeTab, "all">;

export type SampleNotice = {
  id: string;
  pane: NoticePane;
  title: string;
  when: string;
};

export const sampleNotices: SampleNotice[] = [
  { id: "lead", pane: "leads", title: "New request · #1008", when: "2 h" },
  { id: "draft", pane: "3d", title: "3D draft ready · Living", when: "3 h" },
  { id: "reshoot", pane: "3d", title: "Kitchen needs a re-shoot", when: "3 h" },
  { id: "views", pane: "views", title: "400+ views · #1008", when: "1 d" },
  { id: "credits", pane: "billing", title: "+200 credits", when: "Today" },
  { id: "pay", pane: "billing", title: "Payment failed (example)", when: "1 w" },
];
