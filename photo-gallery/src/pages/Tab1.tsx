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

import { PICTURES_URL, mapPicture, useWordPressPosts } from '../hooks/useWordPressPosts';
import './Tab1.css';

const Tab1: React.FC = () => {
  const { posts, loading, error, reload } = useWordPressPosts(PICTURES_URL, mapPicture);

  const handleRefresh = async (event: RefresherCustomEvent) => {
    await reload();
    event.detail.complete();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Pictures</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Pictures</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>
        {loading ? (
          <IonText>
            <p className="ion-padding">Loading pictures...</p>
          </IonText>
        ) : null}
        {error ? (
          <IonText color="danger">
            <p className="ion-padding">{error}</p>
          </IonText>
        ) : null}
        {posts.map((post) => (
          <IonCard key={post.id}>
            {post.image ? <IonImg className="picture-photo" src={post.image} alt={post.title} /> : null}
            <IonCardHeader>
              <IonCardTitle>{post.title}</IonCardTitle>
              <IonCardSubtitle>Picture: {post.picture}</IonCardSubtitle>
            </IonCardHeader>
            <IonCardContent>
              <p className="cms-text">Image description: {post.imageDescription}</p>
              <p>Question: {post.question ? 'Yes' : 'No'}</p>
            </IonCardContent>
          </IonCard>
        ))}
      </IonContent>
    </IonPage>
  );
};

export default Tab1;
