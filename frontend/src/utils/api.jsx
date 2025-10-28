class Api {
  constructor({ url, headers }) {
    (this.url = url), (this.headers = headers);
  }

  // Método para obtener headers dinámicamente con token
  _getHeaders() {
    const token = localStorage.getItem("jwt");
    const headers = { ...this.headers };

    if (token) {
      headers.authorization = `Bearer ${token}`;
    }

    return headers;
  }
  //metodo para obtener la infromación del Usuario
  getUserInfo() {
    return fetch(`${this.url}/api/users/me`, {
      headers: this._getHeaders(),
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        } else {
          throw new Error("Error en la conexion, Codigo : " + res.status);
        }
      })
      .then((userData) => {
        return userData;
      });
  }
  /* metodo para obtener Cards */
  getInitialCards() {
    return fetch(`${this.url}/api/cards`, {
      headers: this._getHeaders(),
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        } else {
          throw new Error(
            "Error en la conexión, cards no disponibles codigo : " + res.status
          );
        }
      })
      .then((data) => {
        return data;
      });
  }

  /* metodo para editar datos de perfil */
  patchEditProfile({ name, about }) {
    return fetch(`${this.url}/api/users/profile`, {
      method: "PATCH",
      headers: this._getHeaders(),
      body: JSON.stringify({ name, about }),
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        } else {
          throw new Error("Error en la conexión, codigo : " + res.status);
        }
      })
      .then((data) => {
        return data;
      });
  }
  //metodo para generar una nueva Card
  postNewCard({ name, link }) {
    return fetch(`${this.url}/api/cards`, {
      method: "POST",
      headers: this._getHeaders(),
      body: JSON.stringify({ name, link }),
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        } else {
          throw new Error("Error en la conexión, codigo : " + res.status);
        }
      })
      .then((data) => {
        return data;
      });
  }

  //metodo para eliminar una Card
  deleteCard(cardId) {
    return fetch(`${this.url}/api/cards/${cardId}`, {
      method: "DELETE",
      headers: this._getHeaders(),
    }).then((res) => {
      if (res.ok) {
        return res.json();
      } else {
        throw new Error("Error en la conexion, codigo : " + res.status);
      }
    });
  }

  //metodo para likes
  putLikeCard(cardId) {
    return fetch(`${this.url}/api/cards/${cardId}/likes`, {
      method: "PUT",
      headers: this._getHeaders(),
    }).then((res) => {
      if (res.ok) {
        return res.json();
      } else {
        throw new Error("Error al dar like codigo: " + res.status);
      }
    });
  }
  //metodo para quitar likes
  deleteLikeCard(cardId) {
    return fetch(`${this.url}/api/cards/${cardId}/likes`, {
      method: "DELETE",
      headers: this._getHeaders(),
    }).then((res) => {
      if (res.ok) {
        return res.json();
      } else {
        throw new Error("Error al quitar like codigo : " + res.status);
      }
    });
  }

  //metodo para cambiar foto de perfil
  setUserAvatar({ avatar }) {
    return fetch(`${this.url}/api/users/avatar`, {
      method: "PATCH",
      headers: this._getHeaders(),
      body: JSON.stringify({ avatar }),
    }).then((res) => {
      if (res.ok) {
        return res.json();
      } else {
        throw new Error("Error al cargar imagen codigo:" + res.status);
      }
    });
  }
}

/* instancia */
export const api = new Api({
  url: "https://api.aroundeu.chickenkiller.com",
  headers: {
    "Content-Type": "application/json",
  },
});
