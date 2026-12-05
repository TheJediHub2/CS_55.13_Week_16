import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonImg,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonText,
  IonTitle,
  IonToolbar,
  type RefresherCustomEvent,
} from '@ionic/react';

import { STORAGE_URL, mapStorage, useWordPressPosts } from '../hooks/useWordPressPosts';
import './Tab3.css';

const Tab3: React.FC = () => {
  const { posts, loading, error, reload } = useWordPressPosts(STORAGE_URL, mapStorage);

  const handleRefresh = async (event: RefresherCustomEvent) => {
    await reload();
    event.detail.complete();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Storage</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Storage</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>
        {loading ? (
          <IonText>
            <p className="ion-padding">Loading storage...</p>
          </IonText>
        ) : null}
        {error ? (
          <IonText color="danger">
            <p className="ion-padding">{error}</p>
          </IonText>
        ) : null}
        {posts.map((post) => (
          <IonCard key={post.id}>
            {post.images ? (
              <IonImg src={post.images} alt={post.title} />
            ) : (
              <IonText>
                <p className="ion-padding">No image</p>
              </IonText>
            )}
            <IonCardHeader>
              <IonCardTitle>{post.title}</IonCardTitle>
              <IonCardSubtitle>Storage: {post.storage}</IonCardSubtitle>
            </IonCardHeader>
            <IonCardContent>
              <p className="cms-text">Content: {post.content}</p>
              <p>Rating: {post.rating}</p>
            </IonCardContent>
          </IonCard>
        ))}
      </IonContent>
    </IonPage>
  );
};

export default Tab3;
