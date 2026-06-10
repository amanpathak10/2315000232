import java.util.*;

class Notification {
  public long id;
  public String type;
  public long createdAt;
  public boolean isRead;
  public String title;

  public Notification(long id, String type, long createdAt, boolean isRead, String title){
    this.id = id; this.type = type; this.createdAt = createdAt; this.isRead = isRead; this.title = title;
  }
}

public class PriorityNotifications {

  static double score(Notification n){
    int weight = 0;
    switch(n.type.toLowerCase()){
      case "placement": weight = 3; break;
      case "result": weight = 2; break;
      case "event": weight = 1; break;
    }
    double ageHours = (System.currentTimeMillis() - n.createdAt) / 36e5;
    double recency = 1.0 / (1.0 + ageHours);
    return weight * 10 + recency;
  }

  public static List<Notification> topK(List<Notification> notifications, int k){
    PriorityQueue<Map.Entry<Notification, Double>> minHeap = new PriorityQueue<>(Comparator.comparingDouble(e -> e.getValue()));
    for (Notification n : notifications){
      if (n.isRead) continue;
      double s = score(n);
      Map.Entry<Notification, Double> entry = new AbstractMap.SimpleEntry<>(n, s);
      if (minHeap.size() < k) minHeap.add(entry);
      else if (s > minHeap.peek().getValue()){
        minHeap.poll();
        minHeap.add(entry);
      }
    }
    List<Notification> out = new ArrayList<>();
    while(!minHeap.isEmpty()) out.add(minHeap.poll().getKey());
    Collections.reverse(out); // highest first
    return out;
  }

  public static void main(String[] args){
    List<Notification> all = new ArrayList<>();
    long now = System.currentTimeMillis();
    all.add(new Notification(1, "placement", now - 1000L * 60 * 60, false, "Placement 1"));
    all.add(new Notification(2, "result", now - 1000L * 60 * 60 * 5, false, "Result 1"));
    // Add more sample notifications
    for (int i=3;i<=30;i++){
      all.add(new Notification(i, i%3==0?"event":(i%3==1?"placement":"result"), now - i * 1000L * 60 * 30, false, "N"+i));
    }
    List<Notification> top = topK(all, 10);
    for (Notification n : top) System.out.println(n.id + " " + n.type + " " + n.title);
  }
}
